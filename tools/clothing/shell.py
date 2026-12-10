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
    if len(cloud) > 450000: cloud = cloud[rng.choice(len(cloud), 450000, replace=False)]
    tree = cKDTree(cloud); V = R.V; N = R.N
    off = np.full(len(V), np.nan); idx = np.where(mask)[0]
    for s0 in range(0, len(idx), 1500):                   # chunks keep memory small
        ch = idx[s0:s0+1500]
        nb = tree.query_ball_point(V[ch] + N[ch]*0.015, r=0.07 + tube, workers=-1)
        for k, lst in zip(ch, nb):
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

def shell_clip(R, cloud, bones, cfg, typ):
    """like shell_from_ref but the garment edge is cut along the 0.5 contour of a smoothed coverage field (clean hems/collars/cuffs).
    returns dict(V,N,O,W,F) in reference space; O = cloth offset (m)."""
    wsel = sum(R.W[:, SEM.index(b)] for b in bones)
    mask = wsel > 0.5
    if typ == 'top': mask &= R.V[:,1] > 0.78
    off = rays_offsets(R, cloud, mask)
    cov = ~np.isnan(off); o = np.where(cov, off, 0.0)
    A = adjacency(R.I, len(R.V)); deg = np.asarray(A @ np.ones(len(R.V))).ravel(); elig = wsel > 0.3
    for _ in range(3):
        nbc = np.asarray(A @ cov.astype(float)).ravel(); sm = np.asarray(A @ (o*cov)).ravel()/np.maximum(nbc, 1)
        fill = (~cov) & elig & (nbc >= 0.5*deg); o = np.where(fill, sm, o); cov = cov | fill
    known = cov.copy()
    if typ == 'pants':                                   # trousers: coverage by region (waist line to hem line), not by ray hits
        y0, y1 = np.percentile(cloud[:,1], 0.7), np.percentile(cloud[:,1], 99.5)
        cov = cov | (elig & (R.V[:,1] >= y0 - 0.005) & (R.V[:,1] <= y1))
    c = (cov & elig).astype(float)
    nit, thr = (12, 0.32) if typ == 'pants' else (7, 0.5)
    for _ in range(nit): c = 0.5*c + 0.5*np.asarray(A @ c).ravel()/np.maximum(deg, 1)
    c = np.where(elig, c, 0.0)
    o = np.clip(np.where(known, o, np.nan), -0.02, 0.05)
    rows = A.tolil().rows
    for _ in range(3):                                   # median filter (covered only)
        o2 = o.copy()
        for v in np.where(~np.isnan(o))[0]:
            nb = [w for w in rows[v] if not np.isnan(o[w])]
            o2[v] = np.median(np.r_[o[nb], o[v]])
        o = o2
    gm = np.nanmedian(o) if (~np.isnan(o)).any() else 0.01
    for _ in range(8):                                   # extend offsets outward past the cut so the contour has values
        o2 = o.copy()
        for v in np.where(np.isnan(o))[0]:
            nb = [o[w] for w in rows[v] if not np.isnan(o[w])]
            if nb: o2[v] = np.mean(nb)
        o = o2
    o = np.where(np.isnan(o), gm, o)
    o = np.maximum(o + cfg.get('thick', 0.003), cfg.get('minoff', 0.004))
    inside = c > thr
    V = [*R.V]; N = [*R.N]; O = [*o]; W = [*R.W]; F = []
    cache = {}
    def mid(a, b):                                       # a inside, b outside
        k = (a, b)
        if k in cache: return cache[k]
        t = (c[a] - thr)/(c[a] - c[b]); t = float(np.clip(t, 0, 1))
        n = R.N[a]*(1-t) + R.N[b]*t; n /= max(np.linalg.norm(n), 1e-9)
        V.append(R.V[a]*(1-t) + R.V[b]*t); N.append(n); O.append(o[a]*(1-t) + o[b]*t); W.append(R.W[a]*(1-t) + R.W[b]*t)
        cache[k] = len(V) - 1; return cache[k]
    for f in R.I:
        s = inside[f]; k = s.sum()
        if k == 3: F.append(f)
        elif k == 1:
            i = int(np.where(s)[0][0]); a = f[i]; b = f[(i+1) % 3]; d = f[(i+2) % 3]
            F.append([a, mid(a, b), mid(a, d)])
        elif k == 2:
            i = int(np.where(~s)[0][0]); d = f[i]; a = f[(i+1) % 3]; b = f[(i+2) % 3]
            ad = mid(a, d); bd = mid(b, d); F.append([a, b, bd]); F.append([a, bd, ad])
    return dict(V=np.array(V), N=np.array(N), O=np.array(O), W=np.array(W), F=np.array(F, dtype=int))


def shell_vertex(R, cloud, bones, cfg, typ):
    """vertex-based shell on body R (used for the player: every garment vertex IS a body vertex + offset). returns o (all vertices), inside mask, F"""
    wsel = sum(R.W[:, SEM.index(b)] for b in bones)
    mask = wsel > 0.5
    if typ == 'top': mask &= R.V[:,1] > 0.78
    off = rays_offsets(R, cloud, mask)
    hit = ~np.isnan(off); o = np.where(hit, off, 0.0)
    A = adjacency(R.I, len(R.V)); deg = np.asarray(A @ np.ones(len(R.V))).ravel(); elig = wsel > 0.3
    cov = hit.copy()
    for _ in range(3):
        nbc = np.asarray(A @ cov.astype(float)).ravel(); fill = (~cov) & elig & (nbc >= 0.5*deg); cov = cov | fill
    if typ == 'pants':
        y0, y1 = np.percentile(cloud[:,1], 0.7), np.percentile(cloud[:,1], 99.5)
        cov = cov | (elig & (R.V[:,1] >= y0 - 0.005) & (R.V[:,1] <= y1))
    c = (cov & elig).astype(float)
    nit, thr = (10, 0.34) if typ == 'pants' else (6, 0.5)
    for _ in range(nit): c = 0.5*c + 0.5*np.asarray(A @ c).ravel()/np.maximum(deg, 1)
    inside = (c > thr) & elig
    for _ in range(3):
        nbc = np.asarray(A @ inside.astype(float)).ravel(); inside &= nbc >= 0.4*deg
    rows = A.tolil().rows
    o = np.clip(np.where(hit, off, np.nan), -0.02, 0.06)
    for _ in range(3):
        o2 = o.copy()
        for v in np.where(~np.isnan(o))[0]:
            nb = [w for w in rows[v] if not np.isnan(o[w])]
            o2[v] = np.median(np.r_[o[nb], o[v]])
        o = o2
    gm = np.nanmedian(o) if (~np.isnan(o)).any() else 0.01
    for _ in range(10):
        o2 = o.copy()
        for v in np.where(np.isnan(o))[0]:
            nb = [o[w] for w in rows[v] if not np.isnan(o[w])]
            if nb: o2[v] = np.mean(nb)
        o = o2
    o = np.where(np.isnan(o), gm, o)
    o = np.maximum(o + cfg.get('thick', 0.003), cfg.get('minoff', 0.004))
    F = R.I[inside[R.I].all(1)]
    # cloth bridges muscle grooves: Taubin-smooth the shell, then express it again as an offset from the body (never closer than minoff)
    if cfg.get('smooth', 30):
        ids = np.where(inside)[0]; X = R.V + R.N*o[:, None]
        Ai = A[ids][:, ids]; di = np.asarray(Ai.sum(1)).ravel(); Xs = X[ids].copy()
        for it in range(cfg.get('smooth', 30)):
            for lam in (0.55, -0.58):
                avg = (Ai @ Xs)/np.maximum(di, 1)[:, None]; Xs = Xs + lam*(np.where(di[:, None] > 0, avg, Xs) - Xs)
        o2 = np.einsum('ij,ij->i', Xs - R.V[ids], R.N[ids])
        o[ids] = np.clip(np.maximum(o2, cfg.get('minoff', 0.004) + 0.002), 0.004, 0.07)
    return o, inside, F
