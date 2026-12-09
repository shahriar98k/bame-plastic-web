from build_lib import *
import pyfqmr

def reduce_mesh(V, F, target):
    m = pyfqmr.Simplify(); m.setMesh(V, F.astype('i4'))
    m.simplify_mesh(target_count=int(target), aggressiveness=7, preserve_border=False, verbose=0)
    v, f, _ = m.getMesh(); return v.astype('f8'), f.astype('i8')

def unwrap(V, F, res):
    a = xatlas.Atlas(); a.add_mesh(V.astype('f4'), F.astype('u4'))
    co = xatlas.ChartOptions(); po = xatlas.PackOptions()
    po.resolution = res; po.padding = 4; po.bilinear = True; po.create_image = False
    a.generate(co, po, False)
    vm, idx, uv = a.get_mesh(0)
    return vm.astype('i8'), idx.astype('i8'), uv.astype('f8')

def bake(Vn, Fn, UV, size, tree, col):
    img = np.zeros((size, size, 3), 'u1'); fill = np.zeros((size, size), bool)
    px, py, pos = [], [], []
    T = UV[Fn] * size
    for t in range(len(Fn)):
        a, b, c = T[t]
        x0, x1 = int(max(0, np.floor(min(a[0], b[0], c[0]) - 1))), int(min(size-1, np.ceil(max(a[0], b[0], c[0]) + 1)))
        y0, y1 = int(max(0, np.floor(min(a[1], b[1], c[1]) - 1))), int(min(size-1, np.ceil(max(a[1], b[1], c[1]) + 1)))
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1+1)+0.5, np.arange(y0, y1+1)+0.5)
        d = (b[1]-c[1])*(a[0]-c[0]) + (c[0]-b[0])*(a[1]-c[1])
        if abs(d) < 1e-9: continue
        l1 = ((b[1]-c[1])*(gx-c[0]) + (c[0]-b[0])*(gy-c[1]))/d
        l2 = ((c[1]-a[1])*(gx-c[0]) + (a[0]-c[0])*(gy-c[1]))/d
        l3 = 1-l1-l2; m = (l1 >= -0.06) & (l2 >= -0.06) & (l3 >= -0.06)
        if not m.any(): continue
        L = np.stack([l1[m], l2[m], l3[m]], 1); L = np.clip(L, 0, 1); L /= L.sum(1, keepdims=True)
        pos.append(L @ Vn[Fn[t]]); px.append(gx[m].astype(int)); py.append(gy[m].astype(int))
    pos = np.vstack(pos); px = np.concatenate(px); py = np.concatenate(py)
    _, ii = tree.query(pos, k=3, workers=-1)
    c = col[ii].astype('f8').mean(1)
    img[py, px] = np.clip(c, 0, 255).astype('u1'); fill[py, px] = True
    # dilate into the padding
    dist, (iy, ix) = distance_transform_edt(~fill, return_indices=True)
    grow = (~fill) & (dist <= 6)
    img[grow] = img[iy[grow], ix[grow]]
    rest = ~(fill | grow)
    if rest.any(): img[rest] = img[fill].mean(0).astype('u1')
    return img

def smooth_weights(F, Wt, it=2):
    n = len(Wt)
    from scipy.sparse import coo_matrix
    e = np.r_[F[:,[0,1]], F[:,[1,2]], F[:,[2,0]]]; e = np.r_[e, e[:, ::-1]]
    A = coo_matrix((np.ones(len(e)), (e[:,0], e[:,1])), shape=(n, n)).tocsr(); A.data[:] = 1
    deg = np.asarray(A.sum(1)).ravel()[:, None]
    for _ in range(it): Wt = 0.5*Wt + 0.5*(A @ Wt)/np.maximum(deg, 1)
    return Wt / np.maximum(Wt.sum(1, keepdims=True), 1e-9)

class Ref:
    def __init__(self):
        r = load_ref(); self.r = r
        self.V, self.P = pose_hanging(r)
        self.I = r['I']; self.W = r['W']; self.N = normals(self.V, self.I)
        self.tree = cKDTree(self.V)
        self.meas = measure(self.V, self.W, self.P)
        self.neck_y = float(self.P['neck'][1]); self.ankle_y = float(self.P['ftL'][1])
        fm = self.W[:, SEM.index('ftL')] > 0.5
        self.foot = dict(ymin=float(self.V[fm,1].min()), z0=float(self.V[fm,2].min()), z1=float(self.V[fm,2].max()), cx=float(self.V[fm,0].mean()), cz=float(self.V[fm,2].mean()))

def sdist(R, X):
    d, j = R.tree.query(X, workers=-1)
    return d, np.einsum('ij,ij->i', X - R.V[j], R.N[j]), j

def align_top(R, V, cfg):
    S = V[::max(1, len(V)//1500)]
    cen = np.abs(S[:,0]) < 0.1*np.ptp(S[:,0])
    def place(p, X):
        s, ty, tz = p; Y = X*s; Y[:,1] += ty; Y[:,2] += tz; return Y
    def cost(p):
        s, ty, tz = p
        if s <= 0.2: return 1e9
        Y = place(p, S); d, sd, j = sdist(R, Y)
        near = d < 0.12
        pen = np.clip(0.004 - sd[near], 0, None); pen = (pen**2).sum()*40 if near.any() else 0
        gap = ((np.clip(sd[near], 0, 0.08))**2).sum()*0.15
        far = (np.clip(d - 0.09, 0, None)**2).sum()*4.0
        top = np.percentile(place(p, S[cen])[:,1], 98) if cen.any() else 0
        neck = ((top - (R.neck_y + cfg.get('neck_off', 0.0)))**2)*len(S)*0.08
        return (pen + gap + far + neck)/len(S)
    hg = np.ptp(V[:,1]); best = None
    for s0 in np.linspace(0.6, 1.7, 12) * (0.69/hg):
        ty0 = R.neck_y + cfg.get('neck_off', 0.0) - np.percentile(S[cen][:,1]*s0, 98) if cen.any() else 1.0
        for dz in (-0.03, 0.0, 0.03):
            p0 = np.array([s0, ty0, dz]); c = cost(p0)
            if best is None or c < best[0]: best = (c, p0)
    res = minimize(cost, best[1], method='Nelder-Mead', options=dict(xatol=1e-4, fatol=1e-9, maxiter=400))
    p = res.x
    if 'scale_mul' in cfg: p[0] *= cfg['scale_mul']
    return V*p[0] + np.array([0, p[1], p[2]]), p, res.fun

def align_pants(R, V, cfg):
    S = V[::max(1, len(V)//1500)]
    top_t = cfg.get('waist_y', 1.0); hem_t = cfg.get('hem_y', 0.085)
    y0, y1 = np.percentile(V[:,1], 0.5), np.percentile(V[:,1], 99.5)
    sy = (top_t - hem_t)/(y1 - y0); ty = hem_t - y0*sy
    def place(p, X):
        sx = p[0]; Y = X.copy(); Y[:,0]*=sx; Y[:,2] = Y[:,2]*sx + p[1]; Y[:,1] = Y[:,1]*sy + ty; return Y
    def cost(p):
        Y = place(p, S); d, sd, j = sdist(R, Y); near = d < 0.1
        pen = (np.clip(0.004 - sd[near], 0, None)**2).sum()*40; gap = (np.clip(sd[near], 0, 0.08)**2).sum()*0.15
        far = (np.clip(d - 0.07, 0, None)**2).sum()*4.0
        return (pen + gap + far)/len(S)
    best = min(((cost([s, 0]), s) for s in np.linspace(0.6, 1.8, 40)*(0.38/np.ptp(V[:,0]))), key=lambda t: t[0])[1]
    res = minimize(cost, [best, 0.0], method='Nelder-Mead', options=dict(xatol=1e-4, fatol=1e-9))
    Y = place(res.x, V); return Y, (res.x[0], sy, ty, res.x[1])

def toe_dir_fix(V):
    """make the toe point to +Z: heel side has the tall collar"""
    z = V[:,2]; z0, z1 = z.min(), z.max(); L = z1 - z0
    a = V[z < z0 + 0.3*L]; b = V[z > z1 - 0.3*L]
    ha = a[:,1].max() if len(a) else 0; hb = b[:,1].max() if len(b) else 0
    hma = np.percentile(a[:,1], 90) if len(a) else 0; hmb = np.percentile(b[:,1], 90) if len(b) else 0
    return hmb < hma   # toe at +z means the +z end is lower

def place_shoe(R, V, cfg):
    L0 = R.foot['z1'] - R.foot['z0']
    s = L0 * cfg.get('foot_mul', 1.02) / np.ptp(V[:,2])
    Y = V * s
    Y[:,1] += R.foot['ymin'] - Y[:,1].min() + cfg.get('sink', 0.0)
    Y[:,0] += R.foot['cx'] - (Y[:,0].min()+Y[:,0].max())/2
    Y[:,2] += (R.foot['z0'] + R.foot['z1'])/2 - (Y[:,2].min()+Y[:,2].max())/2 + cfg.get('dz', 0.0)
    return Y, s

def transfer_weights(R, X, F, only=None):
    d, j = R.tree.query(X, k=4, workers=-1)
    w = 1.0/(d + 0.01); w /= w.sum(1, keepdims=True)
    Wt = (R.W[j] * w[:, :, None]).sum(1)
    return smooth_weights(F, Wt, 2)

def top4(Wt):
    idx = np.argsort(-Wt, axis=1)[:, :4]; w = np.take_along_axis(Wt, idx, 1)
    w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    return idx.astype('u1'), np.round(w*255).astype('u1')

from skimage import measure as skm
def shell_mesh(P, r, vox, R=None, sub=700_000):
    """clean single-layer shell around surface samples P: iso-surface of the distance field, outer faces only."""
    if len(P) > sub: P = P[rng.choice(len(P), sub, replace=False)]
    tree = cKDTree(P); lo = P.min(0) - r - 3*vox; hi = P.max(0) + r + 3*vox
    ax = [np.arange(lo[i], hi[i], vox) for i in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d, _ = tree.query(G, distance_upper_bound=r*3, workers=-1); d[~np.isfinite(d)] = r*3
    D = d.reshape(len(ax[0]), len(ax[1]), len(ax[2]))
    V, F, N, _ = skm.marching_cubes(D, level=r, spacing=(vox, vox, vox), gradient_direction='ascent')
    V = V + lo
    return V, F.astype('i8'), N

def outer_faces(V, F, N, R):
    """keep faces whose outward normal points away from the reference body (drops the inner wall of the shell)."""
    fn = np.cross(V[F[:,1]]-V[F[:,0]], V[F[:,2]]-V[F[:,0]]); l = np.linalg.norm(fn, axis=1, keepdims=True); l[l==0] = 1; fn /= l
    vn = N[F].mean(1); flip = np.einsum('ij,ij->i', fn, vn) < 0
    F = F.copy(); F[flip] = F[flip][:, [0, 2, 1]]; fn[flip] *= -1
    c = V[F].mean(1); d, j = R.tree.query(c, workers=-1)
    away = np.einsum('ij,ij->i', fn, c - R.V[j]) > 0
    return F[away]


def clean_manifold(V, F):
    """drop faces on edges shared by >2 faces and zero-area faces; compact"""
    a = tri_area(V, F); F = F[a > 1e-12]
    E = np.sort(np.r_[F[:,[0,1]], F[:,[1,2]], F[:,[2,0]]], axis=1)
    key = E[:,0]*len(V) + E[:,1]; u, inv, c = np.unique(key, return_inverse=True, return_counts=True)
    bad = (c[inv].reshape(3, -1).T > 2).any(1)
    return compact(V, F[~bad])

def unwrap_safe(V, F, res):
    """xatlas in a subprocess (it can segfault on bad input). returns None on failure"""
    import subprocess, tempfile, os, pickle
    d = tempfile.mkdtemp(); np.savez(d+'/in.npz', V=V.astype('f4'), F=F.astype('u4'), res=res)
    code = ("import numpy as np, xatlas\nd=np.load('%s/in.npz'); V=np.ascontiguousarray(d['V']); F=np.ascontiguousarray(d['F']); res=int(d['res'])\n"
            "a=xatlas.Atlas(); a.add_mesh(V,F); co=xatlas.ChartOptions(); po=xatlas.PackOptions(); po.resolution=res; po.padding=4; po.bilinear=True; po.create_image=False\n"
            "a.generate(co,po,False); vm,idx,uv=a.get_mesh(0); np.savez('%s/out.npz',vm=vm,idx=idx,uv=uv)\n") % (d, d)
    r = subprocess.run([sys.executable, '-c', code], capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(d+'/out.npz'): return None
    o = np.load(d+'/out.npz'); return o['vm'].astype('i8'), o['idx'].astype('i8'), o['uv'].astype('f8')

def _dirs14():
    d = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]
    for sx in (1,-1):
        for sy in (1,-1):
            for sz in (1,-1): d.append((sx,sy,sz))
    d = np.array(d, 'f8'); return d/np.linalg.norm(d, axis=1, keepdims=True)

def box_unwrap(V, F, size, eff=0.5, pad=4, ndir=14):
    """projection charts (14 directions, connected) + shelf packing. returns vm (new->old vertex), idx (n,3), uv (0..1, row-top)"""
    D = _dirs14()[:ndir]
    fn = np.cross(V[F[:,1]]-V[F[:,0]], V[F[:,2]]-V[F[:,0]]); l = np.linalg.norm(fn, axis=1, keepdims=True); l[l==0] = 1; fn /= l
    lab = np.argmax(fn @ D.T, axis=1)
    # smooth the labels: a face joins the majority label of its edge neighbours (removes hundreds of tiny charts on fine meshes)
    Ef = np.r_[F[:,[0,1]], F[:,[1,2]], F[:,[2,0]]]; ff = np.r_[np.arange(len(F)), np.arange(len(F)), np.arange(len(F))]
    kk = np.sort(Ef, 1); kk = kk[:,0]*len(V) + kk[:,1]; oo = np.argsort(kk); kk = kk[oo]; ff = ff[oo]; sm = kk[1:] == kk[:-1]
    fa, fb = ff[:-1][sm], ff[1:][sm]; dots = fn @ D.T
    for _ in range(4):
        votes = np.zeros((len(F), len(D)))
        votes[np.arange(len(F)), lab] += 1.0
        np.add.at(votes, (fa, lab[fb]), 1.0); np.add.at(votes, (fb, lab[fa]), 1.0)
        votes[dots < 0.45] = -1                                  # never force a face onto a direction it hardly faces
        lab = np.argmax(votes, axis=1)
    # connected components of same-label faces over shared edges
    nF = len(F); parent = np.arange(nF)
    def find(x):
        while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
        return x
    E = np.r_[F[:,[0,1]], F[:,[1,2]], F[:,[2,0]]]; fid = np.r_[np.arange(nF), np.arange(nF), np.arange(nF)]
    key = np.sort(E, 1); key = key[:,0]*len(V) + key[:,1]; o = np.argsort(key); key = key[o]; fid = fid[o]
    same = key[1:] == key[:-1]
    for a, b in zip(fid[:-1][same], fid[1:][same]):
        if lab[a] == lab[b]:
            ra, rb = find(a), find(b)
            if ra != rb: parent[ra] = rb
    root = np.array([find(i) for i in range(nF)])
    charts = {}
    for i, r in enumerate(root): charts.setdefault(r, []).append(i)
    rects = []; data = []
    for r, fl in charts.items():
        fl = np.array(fl); d = D[lab[fl[0]]]
        up = np.array([0,1.0,0]) if abs(d[1]) < 0.9 else np.array([1.0,0,0])
        u = np.cross(up, d); u /= np.linalg.norm(u); v = np.cross(d, u)
        vs = np.unique(F[fl]); P2 = np.c_[V[vs] @ u, V[vs] @ v]
        lo = P2.min(0); ext = np.maximum(P2.max(0) - lo, 1e-4)
        rects.append(ext); data.append((fl, vs, P2 - lo, ext))
    area = sum(e[0]*e[1] for e in rects)
    scale = np.sqrt(eff * size * size / area)
    # shelf pack, tallest first
    order = sorted(range(len(rects)), key=lambda i: -rects[i][1])
    while True:
        x = y = rowh = 0; pos = {}; ok = True
        for i in order:
            w = int(np.ceil(rects[i][0]*scale)) + 2*pad; h = int(np.ceil(rects[i][1]*scale)) + 2*pad
            if w > size: ok = False; break
            if x + w > size: x = 0; y += rowh; rowh = 0
            if y + h > size: ok = False; break
            pos[i] = (x, y, w, h); x += w; rowh = max(rowh, h)
        if ok: break
        scale *= 0.94
        if scale < 1: raise RuntimeError('unwrap cannot fit')
    vm = []; uvs = []; newF = np.zeros_like(F)
    for i, (fl, vs, P2, ext) in enumerate(data):
        x, y, w, h = pos[i]; m = {int(v): len(vm) + k for k, v in enumerate(vs)}
        vm.extend(vs.tolist())
        uvs.append(np.c_[(x + pad + P2[:,0]*scale)/size, (y + pad + P2[:,1]*scale)/size])
        for f in fl: newF[f] = [m[int(F[f,0])], m[int(F[f,1])], m[int(F[f,2])]]
    return np.array(vm), newF, np.vstack(uvs), scale
