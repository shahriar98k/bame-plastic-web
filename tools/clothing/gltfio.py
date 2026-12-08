"""Minimal GLB reader for the clothing tools: world-space triangles + materials + textures. No Blender needed."""
import json, struct, io
import numpy as np
from PIL import Image

CT = {5120:'i1', 5121:'u1', 5122:'i2', 5123:'u2', 5125:'u4', 5126:'f4'}
NC = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}

class GLB:
    def __init__(self, path):
        d = open(path,'rb').read()
        l = struct.unpack('<I', d[12:16])[0]
        self.j = json.loads(d[20:20+l])
        off = 20 + l
        self.b = d[off+8:] if off < len(d) else b''
        self._img = {}

    def acc(self, i):
        j, a = self.j, self.j['accessors'][i]
        n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
        if 'bufferView' not in a:
            return np.zeros((a['count'], n), dt)
        bv = j['bufferViews'][a['bufferView']]
        o = bv.get('byteOffset',0) + a.get('byteOffset',0)
        isz = dt.itemsize*n; st = bv.get('byteStride') or isz
        if st != isz:
            raw = np.frombuffer(self.b, 'u1', st*a['count'], o).reshape(a['count'], st)[:, :isz].copy()
            arr = raw.view(dt).reshape(a['count'], n)
        else:
            arr = np.frombuffer(self.b, dt, a['count']*n, o).reshape(a['count'], n)
        if a.get('normalized'):
            arr = arr.astype('f4') / float(np.iinfo(dt).max)
        return arr

    def image(self, idx):
        if idx in self._img: return self._img[idx]
        im = self.j['images'][idx]
        bv = self.j['bufferViews'][im['bufferView']]
        raw = self.b[bv.get('byteOffset',0): bv.get('byteOffset',0)+bv['byteLength']]
        img = Image.open(io.BytesIO(raw)); img.load()
        self._img[idx] = img.convert('RGBA')
        return self._img[idx]

    def material(self, mi):
        """-> dict(color=(r,g,b,a) 0..1 sRGB-ish, img=PIL|None, uvset, tf=(ox,oy,sx,sy,rot))"""
        out = dict(color=(1,1,1,1), img=None, uvset=0, tf=None, name='default', mode='OPAQUE')
        if mi is None: return out
        m = self.j['materials'][mi]; out['name'] = m.get('name',''); out['mode'] = m.get('alphaMode','OPAQUE')
        pbr = m.get('pbrMetallicRoughness', {})
        sg = m.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness')
        col = pbr.get('baseColorFactor', [1,1,1,1]); tex = pbr.get('baseColorTexture')
        if sg:
            col = sg.get('diffuseFactor', [1,1,1,1]); tex = sg.get('diffuseTexture', tex)
        out['color'] = tuple(col)
        if tex is not None:
            t = self.j['textures'][tex['index']]
            src = t.get('source')
            if src is None:
                for e in t.get('extensions', {}).values():
                    if 'source' in e: src = e['source']
            if src is not None:
                out['img'] = self.image(src)
            out['uvset'] = tex.get('texCoord', 0)
            tt = tex.get('extensions', {}).get('KHR_texture_transform')
            if tt:
                o = tt.get('offset',[0,0]); s = tt.get('scale',[1,1])
                out['tf'] = (o[0], o[1], s[0], s[1], tt.get('rotation',0.0))
                if 'texCoord' in tt: out['uvset'] = tt['texCoord']
        return out

def _local(n):
    if 'matrix' in n:
        return np.array(n['matrix'], 'f8').reshape(4,4).T
    M = np.eye(4)
    t = n.get('translation',[0,0,0]); q = n.get('rotation',[0,0,0,1]); s = n.get('scale',[1,1,1])
    x,y,z,w = q
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                  [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                  [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    M[:3,:3] = R * np.array(s)[None,:]; M[:3,3] = t
    return M

def primitives(g):
    """yield dict(name,path,pos(world),uv(list of 2 arrays|None),idx,mat) for every triangle primitive"""
    j = g.j; out = []
    roots = j['scenes'][j.get('scene',0)]['nodes']
    def walk(ni, parent, path):
        n = j['nodes'][ni]
        W = parent @ _local(n)
        nm = n.get('name','')
        if 'mesh' in n:
            skinned = 'skin' in n
            Wm = np.eye(4) if skinned else W
            m = j['meshes'][n['mesh']]
            for pi, pr in enumerate(m['primitives']):
                if pr.get('mode',4) != 4: continue
                P = g.acc(pr['attributes']['POSITION']).astype('f8')
                P = (np.c_[P, np.ones(len(P))] @ Wm.T)[:, :3]
                uvs = []
                for k in (0,1):
                    a = pr['attributes'].get('TEXCOORD_%d'%k)
                    uvs.append(g.acc(a).astype('f8') if a is not None else None)
                if 'indices' in pr: I = g.acc(pr['indices']).reshape(-1,3).astype('i8')
                else: I = np.arange(len(P)).reshape(-1,3)
                out.append(dict(name=(path+'/'+nm+'#'+str(pi)), mesh=m.get('name',''), node=nm, pos=P, uv=uvs, idx=I,
                                mat=g.material(pr.get('material')), matidx=pr.get('material')))
        for c in n.get('children', []):
            walk(c, W, path+'/'+nm)
    for r in roots: walk(r, np.eye(4), '')
    return out

def apply_tf(uv, tf):
    if tf is None: return uv
    ox, oy, sx, sy, rot = tf
    c, s = np.cos(rot), np.sin(rot)
    u = uv[:,0]*sx; v = uv[:,1]*sy
    return np.c_[c*u + s*v + ox, -s*u + c*v + oy]
