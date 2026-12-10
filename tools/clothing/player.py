"""Per-garment shells fitted to the PLAYER's own mesh (every garment vertex = one body vertex + offset, body's own skin)."""
import time, sys
from shell import *
from gltfio import GLB
import build_outfits as BO
PLY = {'Hips':'hips','Spine':'spine','Chest':'chest','Shoulder_L':'chest','Shoulder_R':'chest','Neck':'neck','Head':'head','UpperArm_L':'uaL','LowerArm_L':'faL','Hand_L':'haL',
       'UpperArm_R':'uaR','LowerArm_R':'faR','Hand_R':'haR','UpperLeg_L':'thL','LowerLeg_L':'shL','Foot_L':'ftL','Toes_L':'ftL','UpperLeg_R':'thR','LowerLeg_R':'shR','Foot_R':'ftR','Toes_R':'ftR'}
class PlayerRef:
    def __init__(self, path='/home/claude/bame-plastic-web/models/player-man-v1.glb', height=1.75):
        g = GLB(path); j = g.j; pr = j['meshes'][0]['primitives'][0]
        Vn = g.acc(pr['attributes']['POSITION']).astype('f8'); self.Nn = g.acc(pr['attributes']['NORMAL']).astype('f8')
        self.miny = float(Vn[:,1].min()); self.s = height/float(Vn[:,1].max() - self.miny)
        self.Vn = Vn; self.V = (Vn - [0, self.miny, 0]) * self.s; self.N = self.Nn/np.maximum(np.linalg.norm(self.Nn, axis=1, keepdims=True), 1e-9)
        self.I = g.acc(pr['indices']).reshape(-1,3).astype('i8')
        sk = j['skins'][0]; J = sk['joints']; names = [j['nodes'][i]['name'] for i in J]
        ibm = g.acc(sk['inverseBindMatrices']).astype('f8').reshape(-1,4,4).transpose(0,2,1)
        P = {}; weak = {}
        for k, n in enumerate(names):
            if n not in PLY: continue
            s_ = PLY[n]; w = ('Shoulder' in n) or ('Toes' in n); p = (np.linalg.inv(ibm[k])[:3,3] - [0, self.miny, 0]) * self.s
            if s_ in P and not (weak[s_] and not w): continue
            P[s_] = p; weak[s_] = w
        self.P = P
        JI = g.acc(pr['attributes']['JOINTS_0']).astype(int); WT = g.acc(pr['attributes']['WEIGHTS_0']).astype('f8')
        self.JI = JI; self.WT = WT; self.names = names
        W = np.zeros((len(self.V), 17))
        for c in range(4):
            for vi in range(len(self.V)):
                n = names[JI[vi,c]]
                if n in PLY and WT[vi,c] > 0: W[vi, SEM.index(PLY[n])] += WT[vi,c]
        self.W = W/np.maximum(W.sum(1, keepdims=True), 1e-9)
        self.tree = cKDTree(self.V); self.neck_y = float(P['neck'][1]); self.ankle_y = float(P['ftL'][1])

def process_player(cfg, PR):
    typ = cfg['type']; sz = {'top': 416, 'pants': 384}[typ]; t0 = time.time()
    C, cC, sel = BO.prep_cloud(cfg, typ)
    if typ == 'top': CA, p = align_top_depth(PR, C, cfg); info = dict(s=float(p[0]), ty=float(p[1]))
    else:
        _, pp = align_pants(PR, C[::max(1, len(C)//20000)], cfg); CA = C.copy(); CA[:,0] *= pp[0]; CA[:,2] = CA[:,2]*pp[0] + pp[3]; CA[:,1] = CA[:,1]*pp[1] + pp[2]; info = dict(sx=float(pp[0]), sy=float(pp[1]))
    o, inside, F = shell_vertex(PR, CA, TOP_BONES if typ == 'top' else PANTS_BONES, cfg, typ)
    X = PR.V + PR.N*o[:, None]
    used = np.unique(F); m = -np.ones(len(X), int); m[used] = np.arange(len(used)); Xs = X[used]; Fs = m[F]
    vm, idx, uv, sc = box_unwrap(Xs, Fs, sz)
    sub = max(1, len(CA)//500000); tree = cKDTree(CA[::sub]); img = bake(Xs[vm], idx, uv, sz, tree, cC[::sub])
    vid = used[vm]
    return dict(cfg=cfg, vid=vid, off=o[vid], F=idx, uv=uv, img=img, X=X[vid], info=info, secs=time.time()-t0)

PCACHE = '/tmp/player_cache'; POUT = '/home/claude/bame-plastic-web/models/outfits/player'
def build_all(args):
    import pickle, os
    os.makedirs(PCACHE, exist_ok=True); PR = PlayerRef(); t00 = time.time()
    for cfg in BO.G:
        if cfg['type'] == 'shoe': continue
        if args and cfg['id'] not in args: continue
        f = '%s/%s.pkl' % (PCACHE, cfg['id'])
        if os.path.exists(f) and not args: continue
        if time.time() - t00 > 220: print('time budget reached; re-run'); break
        try:
            o = process_player(cfg, PR); pickle.dump(o, open(f, 'wb'))
            print('%-16s ok verts %5d tris %5d %.0fs' % (cfg['id'], len(o['vid']), len(o['F']), o['secs']), flush=True)
        except Exception as e:
            import traceback; print(cfg['id'], 'FAILED', repr(e)); traceback.print_exc(limit=3)

def export_player():
    import pickle, os, json
    from PIL import Image
    os.makedirs(POUT, exist_ok=True); PR = PlayerRef(); items = {}
    for cfg in BO.G:
        f = '%s/%s.pkl' % (PCACHE, cfg['id'])
        if cfg['type'] == 'shoe' or not os.path.exists(f): continue
        o = pickle.load(open(f, 'rb')); blob = bytearray()
        def put(a):
            while len(blob) % 4: blob.append(0)
            blob.extend(np.ascontiguousarray(a).tobytes())
        put(o['vid'].astype('u2')); put(np.clip(np.round(o['off']/0.1*255), 0, 255).astype('u1')); put(o['uv'].astype('f4')); put(o['F'].astype('u2'))
        open('%s/%s.bin' % (POUT, cfg['id']), 'wb').write(bytes(blob))
        Image.fromarray(o['img']).save('%s/%s.webp' % (POUT, cfg['id']), quality=86, method=6)
        items[cfg['id']] = dict(nv=int(len(o['vid'])), ni=int(len(o['F'])), size=int(o['img'].shape[0]))
    json.dump(dict(s=PR.s, miny=PR.miny, items=items), open(POUT + '/../player.json', 'w'), separators=(',', ':'))
    print('exported', len(items), 'player garments')

if __name__ == '__main__':
    a = sys.argv[1:]
    if a == ['export']: export_player()
    else: build_all(a)
