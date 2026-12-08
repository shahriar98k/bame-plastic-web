"""Adds NEW garments to models/outfits/ WITHOUT rebuilding the existing items (account 1, 8 Dec 2026).
Needs the existing outfits.json/outfits.bin/atlas.webp in place. Solid-colour garments: all UVs point at one white texel of the
existing atlas, so the atlas is not touched; colour comes from `tint` (first tint = default look).
usage: python3 append_outfits.py [build|write]   (build = run the pipeline, cached in /tmp/outfit_cache; write = append to json/bin)"""
import sys, os, json, pickle, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import build_outfits as B
from PIL import Image
B.U = '/home/claude/split/'
NEW = [
 dict(id='kameez_black', file='kameez_black', type='top', tags=['smart','casual'], set='desi', tint=['#141414','#f2efe6','#8a8f98','#2f3b52','#6b4f3a']),
 dict(id='shalwar_black', file='shalwar_black', type='pants', tags=['any'], set='desi', tint=['#141414','#f2efe6','#8a8f98','#2f3b52','#6b4f3a']),
]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'outfits')
def white_texel():
    a = np.asarray(Image.open(OUT + '/atlas.webp').convert('RGB')).astype(int); lo = np.asarray(Image.open(OUT + '/atlas-lo.webp').convert('RGB')).astype(int)
    ok = (a.min(2) >= 250)
    from scipy.ndimage import minimum_filter
    ok = minimum_filter(ok.astype(np.uint8), size=7) > 0
    ys, xs = np.nonzero(ok)
    for y, x in zip(ys, xs):
        if 2 <= y//2 < lo.shape[0]-2 and 2 <= x//2 < lo.shape[1]-2 and lo[y//2-1:y//2+2, x//2-1:x//2+2].min() >= 248: return x + .5, y + .5
    raise RuntimeError('no white texel')
if sys.argv[1:] == ['build']:
    R = B.Ref(); t0 = time.time()
    for cfg in NEW:
        f = '%s/%s.pkl' % (B.CACHE, cfg['id'])
        if os.path.exists(f): continue
        if time.time() - t0 > 200: print('budget; re-run'); break
        o = B.process(cfg, R); print(cfg['id'], 'ok', len(o['rp']), len(o['F']), o['info'], '%.0fs' % o['secs'], flush=True)
elif sys.argv[1:] == ['write']:
    man = json.load(open(OUT + '/outfits.json')); blob = bytearray(open(OUT + '/outfits.bin', 'rb').read())
    man['items'] = [e for e in man['items'] if e['id'] not in [c['id'] for c in NEW]]
    # (re-running replaces; bin keeps old bytes unreferenced only if you re-run: rebuild bin from git first)
    wx, wy = white_texel(); print('white texel', wx, wy)
    def put(arr):
        while len(blob) % 4: blob.append(0)
        off = len(blob); blob.extend(np.ascontiguousarray(arr).tobytes()); return off
    for cfg in NEW:
        o = pickle.load(open('%s/%s.pkl' % (B.CACHE, cfg['id']), 'rb'))
        uv = np.tile(np.array([[wx / 2048.0, wy / 2048.0]]), (len(o['rp']), 1))
        e = dict(id=cfg['id'], type=cfg['type'], tags=cfg['tags'], set=cfg['set'], nv=int(len(o['rp'])), ni=int(len(o['F'])), kind='shell', tint=cfg['tint'])
        e['rp'] = put(o['rp'].astype('f4')); e['uv'] = put(uv.astype('f4')); e['idx'] = put(o['F'].astype('u2'))
        e['rn'] = put(np.round(o['rn']*127).astype('i1')); e['off'] = put(np.clip(np.round(o['off']/0.1*255), 0, 255).astype('u1'))
        e['jw'] = put(np.concatenate([o['jw'][0], o['jw'][1]], 1).astype('u1'))
        man['items'].append(e)
    json.dump(man, open(OUT + '/outfits.json', 'w'), separators=(',', ':')); open(OUT + '/outfits.bin', 'wb').write(bytes(blob))
    print('appended', [c['id'] for c in NEW], 'bin KB', len(blob)//1024)
