"""Builds models/outfits/{outfits.json,outfits.bin,atlas*.webp} from raw garment GLBs.
usage: python3 build_outfits.py [id ...]   (no ids = all).  See README.md in this folder."""
import json, os, sys, time, pickle
from build_lib2 import *
from PIL import Image
OUT = '/home/claude/bame-plastic-web/models/outfits'; CACHE = '/tmp/outfit_cache'; DBG = '/home/claude/bame-plastic-web/_dbg'
os.makedirs(OUT, exist_ok=True); os.makedirs(CACHE, exist_ok=True)

# type: top | pants | shoe.  tags drive which combinations are allowed.  brand=True -> real brand logo (owner may switch off)
G = [
 dict(id='tee_white',  file='t_shirt',            type='top', tags=['casual'], tint=['#ffffff','#1f2a44','#3b5d3a','#7a1f2b','#c9a227','#4a4a4a']),
 dict(id='hoodie_green', file='mens_redblue_hoodie_-_medium', type='top', tags=['casual'], drop=['^.*Object_[2-7]\\|'], neck_off=0.18),
 dict(id='flannel_navy', file='mens_caro_flannel_shirt', type='top', tags=['casual']),
 dict(id='tee_tommy', file='realistic_3d_model_of_mens_t-shirt', type='top', tags=['casual'], brand='Tommy Hilfiger'),
 dict(id='polo_black', file='collar_t-shirt_model', type='top', tags=['smart','casual']),
 dict(id='shirt_plaid', file='mens_casual_shirt', type='top', tags=['casual','smart']),
 dict(id='shirt_sky',  file='shirt_for_men',      type='top', tags=['smart'], drop=['Material327563']),
 dict(id='shirt_blocks', file='color_blocked_shirt', type='top', tags=['casual','smart'], drop=['Material2488']),
 dict(id='batik_green', file='1_men_batik_shirt_short', type='top', tags=['smart','casual'], drop=['stand','dummy']),
 dict(id='batik_blue', file='batik_men_shirt',    type='top', tags=['smart','casual'], drop=['Manequeen']),
 dict(id='polo_camo',  file='men_polo_shirt_camouflage_pattern', type='top', tags=['casual'], drop=['Material2927']),
 dict(id='shirt_white', file='mens_shirt',        type='top', tags=['smart'], only_mat=['Poplin'], tint=['#ffffff','#bcd4ee','#e8d9c0','#c9d8c5']),
 dict(id='hoodie_black', file='hoodie_black',     type='top', tags=['casual'], neck_off=0.15),
 dict(id='pants_white', file='mens_pant',         type='pants', tags=['any'], tint=['#ffffff','#2b3447','#5b4a37','#3a3a3a']),
 dict(id='pants_green', file='male_metahuman_outfit', type='pants', tags=['any'], only_mat=['Twill']),
 dict(id='pants_black', file='mens_slacks_and_shoes', type='pants', tags=['any'], only_mat=['Pants'], only=[0]),
 dict(id='shoe_black_lace', file='pb137_shoe_mid', type='shoe', tags=['casual','dress']),
 dict(id='shoe_black_low',  file='pb135_shoe_low', type='shoe', tags=['casual','dress']),
 dict(id='shoe_sperry', file='sperry_halyard_shoe_mens_size_12', type='shoe', tags=['casual']),
 dict(id='shoe_adidas_mid', file='shoes_adidas_raleigh_mid', type='shoe', tags=['casual'], brand='Adidas'),
 dict(id='shoe_adidas_white', file='mens_shoes', type='shoe', tags=['casual'], brand='Adidas'),
 dict(id='shoe_oxford', file='oxford_style_leather_shoe_for_men', type='shoe', tags=['dress']),
 dict(id='shoe_columbia', file='columbia_mens_shoe', type='shoe', tags=['casual']),
 dict(id='shoe_slacks', file='mens_slacks_and_shoes', type='shoe', tags=['dress'], only=[1], pair=True),
]
SIZE = dict(top=416, pants=256, shoe=192)
from shell import *

def prep_cloud(cfg, typ):
    g = GLB(U + cfg['file'] + '.glb'); ps = primitives(g)
    if 'only' in cfg: ps = [ps[i] for i in cfg['only']]
    if 'only_mat' in cfg: ps = [p for p in ps if any(m in p['mat']['name'] for m in cfg['only_mat'])]
    sel = select(ps, cfg)
    cP, cC = colour_cloud(sel, 900000); Vw, F0 = weld(sel, 1e-3)
    W, ang, c0, Rm = auto_orient(Vw, F0); C = (cP - c0) @ Rm.T
    if typ == 'top' and not front_ok_top(C): C = (cP - c0) @ (rot_matrix((0,180,0)) @ Rm).T
    return C, cC, sel

def process(cfg, R):
    t0 = time.time(); typ = cfg['type']; sz = SIZE[typ]
    C, cC, sel = prep_cloud(cfg, typ)
    if typ == 'shoe':
        C = C - C.mean(0)
        if not cfg.get('pair'):
            xz = C[::50][:, [0, 2]]; w_, v_ = np.linalg.eigh(np.cov(xz.T)); ax = v_[:, 1]          # principal horizontal axis -> z
            yaw = np.arctan2(ax[0], ax[1]); C = C @ rot_matrix((0, np.degrees(yaw), 0)).T
        if not toe_dir_fix(C): C = C @ rot_matrix((0, 180, 0)).T
        if cfg.get('pair'):
            keep = C[:,0] > 0; C = C[keep]; cC = cC[keep]
        CA, s = place_shoe(R, C, cfg)
        V, F, N = shell_mesh(CA, 0.003, 0.0045); F = outer_faces(V, F, N, R); F = drop_small_components(V, F, 0.08); V, F = compact(V, F)
        V, F = reduce_mesh(V, F, 600); V, F = clean_manifold(V, F)
        vm, idx, uv, sc = box_unwrap(V, F, sz, pad=2, ndir=6); X = V[vm]
        tree = cKDTree(CA[::max(1, len(CA)//500000)]); img = bake(X, idx, uv, sz, tree, cC[::max(1, len(CA)//500000)])
        o = dict(cfg=cfg, kind='rigid', rp=X, F=idx, uv=uv, img=img, info=dict(s=float(s)))
    else:
        if typ == 'top': CA, p = align_top_depth(R, C, cfg); info = dict(s=float(p[0]), ty=float(p[1]))
        else:
            _, pp = align_pants(R, C[::max(1, len(C)//20000)], cfg); CA = C.copy(); CA[:,0] *= pp[0]; CA[:,2] = CA[:,2]*pp[0] + pp[3]; CA[:,1] = CA[:,1]*pp[1] + pp[2]; info = dict(sx=float(pp[0]), sy=float(pp[1]))
        off, cov, F = shell_from_ref(R, CA, TOP_BONES if typ == 'top' else PANTS_BONES, cfg, typ)
        X = R.V + R.N*off[:, None]
        used = np.unique(F); m = -np.ones(len(X), int); m[used] = np.arange(len(used)); Xs = X[used]; Fs = m[F]
        vm, idx, uv, sc = box_unwrap(Xs, Fs, sz)
        tree = cKDTree(CA[::max(1, len(CA)//500000)]); img = bake(Xs[vm], idx, uv, sz, tree, cC[::max(1, len(CA)//500000)])
        rv = used[vm]                                   # reference vertex id per output vertex
        jw = top4(R.W[rv])
        o = dict(cfg=cfg, kind='shell', rp=R.V[rv], rn=R.N[rv], off=off[rv], F=idx, uv=uv, img=img, jw=jw, info=info, rv=rv)
    o['secs'] = time.time() - t0
    pickle.dump(o, open('%s/%s.pkl' % (CACHE, cfg['id']), 'wb')); return o

def dump_debug(o, R):
    os.makedirs(DBG, exist_ok=True); i = o['cfg']['id']; Image.fromarray(o['img']).save('%s/%s.png' % (DBG, i))
    X = o['rp'] + (o['rn']*o['off'][:, None] if o['kind'] == 'shell' else 0)
    json.dump(dict(ref=dict(p=R.V.round(4).ravel().tolist(), i=R.I.ravel().tolist()), g=dict(p=X.round(4).ravel().tolist(), i=o['F'].ravel().tolist(), uv=o['uv'].round(4).ravel().tolist(), tex=i+'.png')), open('%s/%s.json' % (DBG, i), 'w'))

def pack_atlas(items, A=2048, gap=6):
    order = sorted(items, key=lambda o: -o['img'].shape[0]); x = y = rh = 0; atlas = np.zeros((A, A, 3), 'u1'); atlas[:] = 128; rects = {}
    for o in order:
        n = o['img'].shape[0]
        if x + n + gap > A: x = 0; y += rh + gap; rh = 0
        if y + n > A: raise RuntimeError('atlas full')
        atlas[y:y+n, x:x+n] = o['img']; rects[o['cfg']['id']] = (x, y, n); x += n + gap; rh = max(rh, n)
    return atlas, rects

def export(R):
    items = []
    for cfg in G:
        f = '%s/%s.pkl' % (CACHE, cfg['id'])
        if os.path.exists(f): items.append(pickle.load(open(f, 'rb')))
    atlas, rects = pack_atlas(items)
    Image.fromarray(atlas).save(OUT + '/atlas.webp', quality=88, method=6)
    Image.fromarray(atlas).resize((1024, 1024), Image.LANCZOS).save(OUT + '/atlas-lo.webp', quality=86, method=6)
    blob = bytearray(); man = []
    def put(arr):
        while len(blob) % 4: blob.append(0)
        off = len(blob); blob.extend(np.ascontiguousarray(arr).tobytes()); return off
    for o in items:
        c = o['cfg']; x, y, n = rects[c['id']]; uv = o['uv'].copy(); uv = np.c_[(x + uv[:,0]*n)/2048.0, (y + uv[:,1]*n)/2048.0]
        e = dict(id=c['id'], type=c['type'], tags=c['tags'], nv=int(len(o['rp'])), ni=int(len(o['F'])), kind=o['kind'])
        if c.get('brand'): e['brand'] = c['brand']
        if c.get('tint'): e['tint'] = c['tint']
        e['rp'] = put(o['rp'].astype('f4')); e['uv'] = put(uv.astype('f4')); e['idx'] = put(o['F'].astype('u2'))
        if o['kind'] == 'shell':
            e['rn'] = put(np.round(o['rn']*127).astype('i1')); e['off'] = put(np.clip(np.round(o['off']/0.1*255), 0, 255).astype('u1'))
            e['jw'] = put(np.concatenate([o['jw'][0], o['jw'][1]], 1).astype('u1'))
        man.append(e)
    ref = dict(P={k: [round(float(v), 5) for v in R.P[k]] for k in SEM}, meas={k: v for k, v in R.meas.items()}, height=1.75)
    json.dump(dict(version=1, sem=SEM, atlas='atlas.webp', atlasLo='atlas-lo.webp', atlasSize=2048, ref=ref, items=man), open(OUT + '/outfits.json', 'w'), separators=(',', ':'))
    open(OUT + '/outfits.bin', 'wb').write(bytes(blob))
    print('exported', len(man), 'items; bin %.0f KB' % (len(blob)/1024), 'atlas ok')

if __name__ == '__main__':
    R = Ref(); args = sys.argv[1:]
    if args == ['export']: export(R); sys.exit()
    t00 = time.time()
    for cfg in G:
        if args and cfg['id'] not in args: continue
        if not args and os.path.exists('%s/%s.pkl' % (CACHE, cfg['id'])): continue
        if time.time() - t00 > 230: print('time budget reached; re-run to continue'); break
        try:
            o = process(cfg, R); dump_debug(o, R)
            print('%-18s ok  verts %5d tris %5d  %s  %.0fs' % (cfg['id'], len(o['rp']), len(o['F']), {k: round(v, 3) for k, v in o['info'].items()}, o['secs']), flush=True)
        except Exception as e:
            import traceback; print(cfg['id'], 'FAILED', repr(e)); traceback.print_exc(limit=4)
