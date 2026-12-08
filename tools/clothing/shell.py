from build_lib2 import *

TOP_BONES = ['hips','spine','chest','neck','uaL','faL','uaR','faR']
PANTS_BONES = ['hips','thL','shL','thR','shR','ftL','ftR']

def adjacency(F, n):
    from scipy.sparse import coo_matrix
    e = np.r_[F[:,[0,1]], F[:,[1,2]], F[:,[2,0]]]; e = np.r_[e, e[:, ::-1]]
    A = coo_matrix((np.ones(len(e)), (e[:,0], e[:,1])), shape=(n, n)).tocsr(); A.data[:] = 1; return A

def align_top_depth(R, C, cfg):
    """scale from torso depth (sleeves cannot disturb it), height from the neckline"""
    y0, y1 = np.percentile(C[:,1], 1), np.percentile(C[:,1], 99); h = y1 - y0
    cen = (np.abs(C[:,0]) < 0.12*np.ptp(C[:,0])) & (C[:,1] > y0 + 0.25*h) & (C[:,1] < y0 + 0.6*h)
    gd = np.percentile(C[cen,2], 97) - np.percentile(C[cen,2], 3)
    mt = (R.V[:,1] > 1.0) & (R.V[:,1] < 1.2) & (np.abs(R.V[:,0]) < 0.06)
    rd = np.percentile(R.V[mt,2], 97) - np.percentile(R.V[mt,2], 3)
    s = (rd + 2*cfg.get('ease', 0.012)) / gd * cfg.get('scale_mul', 1.0)
    if 'fixed_scale' in cfg: s = cfg['fixed_scale']
    top = np.percentile(C[(np.abs(C[:,0]) < 0.1*np.ptp(C[:,0]))][:,1], 97)*s
    ty = R.neck_y + cfg.get('neck_off', 0.0) - top
    zc = (np.percentile(C[cen,2], 97) + np.percentile(C[cen,2], 3))/2*s
    rz = (np.percentile(R.V[mt,2], 97) + np.percentile(R.V[mt,2], 3))/2
    return C*s + np.array([0, ty, rz - zc]), (s, ty, rz - zc)

def rays_offsets(R, cloud, mask, tube=0.012, tmax=0.085):
    tree = cKDTree(cloud); V = R.V; N = R.N
    off = np.full(len(V), np.nan); idx = np.where(mask)[0]
    cen = V[idx] + N[idx]*0.015
    nb = tree.query_ball_point(cen, r=0.07 + tube, workers=-1)
    for k, lst in zip(idx, nb):
        if len(lst) < 3: continue
        Q = cloud[lst] - V[k]; t = Q @ N[k]; perp = np.linalg.norm(Q - t[:,None]*N[k], axis=1)
        ok = (perp < tube) & (t > -0.055) & (t < tmax)
        if ok.sum() < 3: continue
        off[k] = np.percentile(t[ok], 15)
    return off

def shell_from_ref(R, cloud, bones, cfg, typ):
    wsel = sum(R.W[:, SEM.index(b)] for b in bones)
    mask = wsel > 0.5
    if typ == 'top': mask &= R.V[:,1] > 0.78
    off = rays_offsets(R, cloud, mask)
    cov = ~np.isnan(off); o = np.where(cov, off, 0.0)
    A = adjacency(R.I, len(R.V)); deg = np.asarray(A @ np.ones(len(R.V))).ravel()
    elig = wsel > 0.3
    for _ in range(3):                                   # closing: fill holes (shoulders, chest)
        nbc = np.asarray(A @ cov.astype(float)).ravel(); sm = np.asarray(A @ (o*cov)).ravel()/np.maximum(nbc, 1)
        fill = (~cov) & elig & (nbc >= 0.5*deg)
        o = np.where(fill, sm, o); cov = cov | fill
    c = (cov & elig).astype(float)                       # smooth coverage field -> clean hem / collar lines, small holes vanish
    nit, thr = (12, 0.32) if typ == 'pants' else (6, 0.5)
    for _ in range(nit): c = 0.5*c + 0.5*np.asarray(A @ c).ravel()/np.maximum(deg, 1)
    newc = (c > thr) & elig
    sm = np.asarray(A @ (o*cov)).ravel()/np.maximum(np.asarray(A @ cov.astype(float)).ravel(), 1)
    o = np.where(cov, o, sm); cov = newc
    for _ in range(3):                                   # trim 1-2 vertex wide spikes at hems / cuffs
        nbc = np.asarray(A @ cov.astype(float)).ravel(); cov &= nbc >= 3
    o = np.clip(np.where(cov, o, 0.0), -0.02, 0.05)
    A2 = A.tolil().rows
    for _ in range(3):                                   # median filter on covered neighbours: kills spikes
        o2 = o.copy()
        for v in np.where(cov)[0]:
            nb = [w for w in A2[v] if cov[w]]
            if nb: o2[v] = np.median(np.r_[o[nb], o[v]])
        o = o2
    for _ in range(2):
        w = np.asarray(A @ cov.astype(float)).ravel(); sv = np.asarray(A @ (o*cov)).ravel(); sm = np.where(w > 0, sv/np.maximum(w, 1), o)
        o = np.where(cov, 0.5*o + 0.5*sm, 0.0)
    o = np.where(cov, np.maximum(o + cfg.get('thick', 0.003), cfg.get('minoff', 0.004)), 0.0)
    fc = cov[R.I].all(1); F = R.I[fc]
    return o, cov, F
