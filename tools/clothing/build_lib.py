import numpy as np, re, sys
from scipy.spatial import cKDTree
from scipy.optimize import minimize
from scipy.ndimage import distance_transform_edt
sys.path.insert(0,'/home/claude/bame-plastic-web/tools/clothing')
from gltfio import *
from common import *
import fast_simplification as fs, xatlas
rng = np.random.default_rng(7)
U = '/mnt/user-data/uploads/'

def tri_area(P, I):
    return 0.5*np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]], P[I[:,2]]-P[I[:,0]]), axis=1)

def select(prims, cfg):
    keep = []
    drop = [re.compile(d, re.I) for d in cfg.get('drop', [])]
    for k, p in enumerate(prims):
        key = p['node'] + '|' + p['mesh'] + '|' + p['mat']['name']
        if any(d.search(key) for d in drop): continue
        keep.append(p)
    diag = np.linalg.norm(np.ptp(np.vstack([p["pos"] for p in keep]), axis=0))
    # drop untextured base layers that have a textured twin (same size, same place)
    out = []
    for p in keep:
        if p['mat']['img'] is None:
            lo, hi = p['pos'].min(0), p['pos'].max(0)
            twin = False
            for q in keep:
                if q is p or q['mat']['img'] is None: continue
                l2, h2 = q['pos'].min(0), q['pos'].max(0)
                if np.abs(lo-l2).max() < 0.02*diag and np.abs(hi-h2).max() < 0.02*diag: twin = True; break
            if twin: continue
        out.append(p)
    # coincident twin layers (flipped back-face copies, double shells): keep the first
    out2 = []
    for p in out:
        dup = False
        for q in out2:
            if abs(len(p['pos'])-len(q['pos'])) > 0.2*len(q['pos']) + 50: continue
            lo, hi = p['pos'].min(0), p['pos'].max(0); l2, h2 = q['pos'].min(0), q['pos'].max(0)
            if np.abs(lo-l2).max() > 0.01*diag or np.abs(hi-h2).max() > 0.01*diag: continue
            sub = p['pos'][::max(1, len(p['pos'])//800)]
            d, _ = cKDTree(q['pos']).query(sub)
            if np.mean(d) < 0.003*diag: dup = True; break
        if not dup: out2.append(p)
    # tiny parts (buttons, labels)
    ar = [tri_area(p['pos'], p['idx']).sum() for p in out2]; tot = sum(ar)
    thr = cfg.get('small', 0.004)
    out3 = [p for p, a in zip(out2, ar) if a >= thr*tot]
    return out3 if out3 else out2

def rot_matrix(deg):
    ax, ay, az = np.radians(deg)
    Rx = np.array([[1,0,0],[0,np.cos(ax),-np.sin(ax)],[0,np.sin(ax),np.cos(ax)]])
    Ry = np.array([[np.cos(ay),0,np.sin(ay)],[0,1,0],[-np.sin(ay),0,np.cos(ay)]])
    Rz = np.array([[np.cos(az),-np.sin(az),0],[np.sin(az),np.cos(az),0],[0,0,1]])
    return Rz @ Ry @ Rx

def colour_cloud(prims, N=1_500_000):
    areas = [tri_area(p['pos'], p['idx']) for p in prims]; tot = sum(a.sum() for a in areas)
    PP, CC = [], []
    for p, a in zip(prims, areas):
        n = max(1000, int(N * a.sum() / tot))
        t = rng.choice(len(a), n, p=a/a.sum())
        r1 = np.sqrt(rng.random(n)); r2 = rng.random(n)
        b = np.c_[1-r1, r1*(1-r2), r1*r2]
        tri = p['idx'][t]
        pos = (p['pos'][tri] * b[:, :, None]).sum(1)
        m = p['mat']; col = np.array(m['color'][:4], 'f8')
        fac = np.clip(col[:3], 0, 1) ** (1/2.2)
        if m['img'] is not None:
            uv = p['uv'][m['uvset']] if p['uv'][m['uvset']] is not None else p['uv'][0]
            uvs = (uv[tri] * b[:, :, None]).sum(1)
            uvs = apply_tf(uvs, m['tf'])
            img = np.asarray(m['img']); H, W = img.shape[:2]
            u = np.mod(uvs[:,0], 1.0); v = np.mod(uvs[:,1], 1.0)
            px = img[np.minimum((v*H).astype(int), H-1), np.minimum((u*W).astype(int), W-1)].astype('f8')
            rgb = px[:, :3] * fac; al = px[:, 3]/255.0 * col[3]
            ok = al > 0.5 if m['mode'] in ('MASK','BLEND') else np.ones(n, bool)
        else:
            rgb = np.tile(fac*255, (n,1)); ok = np.ones(n, bool)
        PP.append(pos[ok]); CC.append(np.clip(rgb[ok], 0, 255).astype('u1'))
    return np.vstack(PP), np.vstack(CC)

def weld(prims, tol_rel=2e-5):
    P = np.vstack([p['pos'] for p in prims]); off = 0; F = []
    for p in prims: F.append(p['idx'] + off); off += len(p['pos'])
    F = np.vstack(F)
    diag = np.linalg.norm(np.ptp(P, axis=0)); q = np.round(P / (diag*tol_rel)).astype('i8')
    _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    V = P[first]; F = inv.ravel()[F]
    ok = (F[:,0]!=F[:,1]) & (F[:,1]!=F[:,2]) & (F[:,0]!=F[:,2]); F = F[ok]
    s = np.sort(F, axis=1); _, u = np.unique(s, axis=0, return_index=True); F = F[np.sort(u)]
    return V, F

def drop_small_components(V, F, frac=0.02):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    n = len(V); e = np.r_[F[:,[0,1]], F[:,[1,2]]]
    g = coo_matrix((np.ones(len(e)), (e[:,0], e[:,1])), shape=(n,n))
    k, lab = connected_components(g, directed=False)
    fa = tri_area(V, F); ca = np.bincount(lab[F[:,0]], weights=fa, minlength=k)
    keep = ca[lab[F[:,0]]] >= frac * ca.max()
    return F[keep]

def compact(V, F):
    used = np.unique(F); m = -np.ones(len(V), int); m[used] = np.arange(len(used))
    return V[used], m[F]

def decimate(V, F, target):
    if len(F) <= target: return V, F
    try:
        V2, F2 = fs.simplify(V.astype('f4'), F.astype('u4'), target_count=int(target), agg=5)
    except TypeError:
        V2, F2 = fs.simplify(V.astype('f4'), F.astype('u4'), target_reduction=1-target/len(F))
    return V2.astype('f8'), F2.astype('i8')

def auto_orient(V, F, top=True):
    """yaw (full circle) + small pitch/roll from mirror symmetry; then make the front face +Z (top: neckline dips at the front)."""
    S = V[rng.choice(len(V), min(4000, len(V)), replace=False)]
    c0 = (S.min(0)+S.max(0))/2
    def cost(a, pitch=0, roll=0):
        R = rot_matrix((pitch, a, roll)); X = (S - c0) @ R.T
        M = X.copy(); M[:,0] *= -1
        d, _ = cKDTree(X).query(M[::2], workers=-1)
        return np.mean(np.minimum(d, 0.1*np.ptp(X[:,1])))
    best = min(((cost(a), a) for a in np.arange(-90, 91, 3)), key=lambda t: t[0])[1]
    res = minimize(lambda x: cost(x[0], x[1], x[2]), [best, 0, 0], method='Nelder-Mead', options=dict(xatol=0.3, fatol=1e-6, maxiter=120))
    a, pi, ro = res.x
    pi = float(np.clip(pi, -12, 12)); ro = float(np.clip(ro, -8, 8))
    R = rot_matrix((pi, a, ro)); W = (V - c0) @ R.T
    return W, (a, pi, ro), c0, R

def front_ok_top(V):
    h = V[:,1]; y0, y1 = h.min(), h.max(); hh = y1-y0
    cx = np.abs(V[:,0]) < 0.12*np.ptp(V[:,0])
    sel = cx & (V[:,1] > y1 - 0.12*hh)
    if sel.sum() < 5: return True
    zs = V[sel, 2]; ys = V[sel, 1]
    zhigh = zs[ys >= np.percentile(ys, 70)].mean()    # high rim = back of collar
    zlow = zs[ys <= np.percentile(ys, 30)].mean()     # low rim = front dip
    return zlow > zhigh
