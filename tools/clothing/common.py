"""Shared definitions: semantic bones, local frames, reference man. The JS fitter (outfit.js) uses the SAME recipes."""
import numpy as np, json, sys
sys.path.insert(0, '/home/claude/bame-plastic-web/tools/clothing')
from gltfio import GLB

SEM = ['hips','spine','chest','neck','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR']
CHILD = {'hips':'spine','spine':'chest','chest':'neck','neck':'head','head':None,
         'uaL':'faL','faL':'haL','haL':None,'uaR':'faR','faR':'haR','haR':None,
         'thL':'shL','shL':'ftL','ftL':None,'thR':'shR','shR':'ftR','ftR':None}
PARENT_FOR_LEAF = {'head':'neck','haL':'faL','haR':'faR'}
# bone names of the reference ped family (Hips/LUp/LLeg/LFoot...) -> semantic
F17 = {'Hips':'hips','Spine':'spine','Chest':'chest','Neck':'neck','Head':'head','LArm':'uaL','LFore':'faL','LHand':'haL',
       'RArm':'uaR','RFore':'faR','RHand':'haR','LUp':'thL','LLeg':'shL','LFoot':'ftL','RUp':'thR','RLeg':'shR','RFoot':'ftR'}

def axis_of(P, s):
    c = CHILD[s]
    if c: v = P[c] - P[s]
    elif s in PARENT_FOR_LEAF: v = P[s] - P[PARENT_FOR_LEAF[s]]
    else: v = np.array([0, -0.2, 1.0])            # foot: forward, slightly down
    return v / np.linalg.norm(v)

def frame_of(P, s):
    """4x4 matrix, columns x,y,z,origin. y along the bone, z = world forward made perpendicular."""
    y = axis_of(P, s)
    z = np.array([0,0,1.0]) - y*y[2]
    if np.linalg.norm(z) < 0.2: z = np.array([1.0,0,0]) - y*y[0]
    z /= np.linalg.norm(z)
    x = np.cross(y, z)
    F = np.eye(4); F[:3,0]=x; F[:3,1]=y; F[:3,2]=z; F[:3,3]=P[s]
    return F

def seglen(P, s):
    c = CHILD[s]
    if c: return float(np.linalg.norm(P[c]-P[s]))
    if s in PARENT_FOR_LEAF: return float(np.linalg.norm(P[s]-P[PARENT_FOR_LEAF[s]]))
    return 0.18

def measure(V, W, P, minw=0.5):
    """per semantic bone: centre/half-extent in local frame of vertices with weight>minw. V (n,3), W (n,17)."""
    out = {}
    for k, s in enumerate(SEM):
        m = W[:, k] > minw
        if m.sum() < 8:
            out[s] = None; continue
        Fi = np.linalg.inv(frame_of(P, s))
        L = (np.c_[V[m], np.ones(m.sum())] @ Fi.T)[:, :3]
        lo = np.percentile(L, 5, axis=0); hi = np.percentile(L, 95, axis=0)
        out[s] = dict(cx=float((lo[0]+hi[0])/2), hx=float((hi[0]-lo[0])/2), cz=float((lo[2]+hi[2])/2), hz=float((hi[2]-lo[2])/2))
    return out

def load_ref(path='/home/claude/bame-plastic-web/models/ped-punching-v1.glb', hang_deg=15.0):
    g = GLB(path); j = g.j
    sk = j['skins'][0]; J = sk['joints']
    ibm = g.acc(sk['inverseBindMatrices']).astype('f8').reshape(-1,4,4).transpose(0,2,1)
    names = [j['nodes'][i]['name'] for i in J]
    pos = {F17[n]: np.linalg.inv(ibm[k])[:3,3] for k, n in enumerate(names) if n in F17}
    pr = j['meshes'][0]['primitives'][0]
    V = g.acc(pr['attributes']['POSITION']).astype('f8')
    JI = g.acc(pr['attributes']['JOINTS_0']).astype(int); WT = g.acc(pr['attributes']['WEIGHTS_0']).astype('f8')
    W = np.zeros((len(V), 17))
    for c in range(4):
        for vi in range(len(V)):
            n = names[JI[vi, c]]
            if n in F17 and WT[vi, c] > 0: W[vi, SEM.index(F17[n])] += WT[vi, c]
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    I = g.acc(pr['indices']).reshape(-1,3).astype(int)
    return dict(V=V, W=W, I=I, P=pos, names=names, g=g, prim=pr)

def pose_hanging(ref, deg=15.0):
    """lower both arms (T-pose -> hanging, deg from vertical) with linear blend skinning. returns posed V, posed joint P"""
    V = ref['V'].copy(); W = ref['W']; P = {k: v.copy() for k, v in ref['P'].items()}
    out = V.copy(); newP = dict(P)
    for side, sgn in (('L', 1), ('R', -1)):
        sh = P['ua'+side]; d = P['fa'+side] - sh; d /= np.linalg.norm(d)
        cur = np.arctan2(d[1], d[0]*sgn)                 # angle of arm vs +x(outward)
        tgt = np.arctan2(-np.cos(np.radians(deg)), np.sin(np.radians(deg)))
        a = (tgt - cur) * sgn                              # rotation about z (mirror for the right arm)
        R = np.array([[np.cos(a), -np.sin(a), 0],[np.sin(a), np.cos(a), 0],[0,0,1]])
        wsum = W[:, SEM.index('ua'+side)] + W[:, SEM.index('fa'+side)] + W[:, SEM.index('ha'+side)]
        moved = (V - sh) @ R.T + sh
        out = out + wsum[:, None] * (moved - V)
        for s in ('ua','fa','ha'): newP[s+side] = (P[s+side] - sh) @ R.T + sh
    return out, newP

def normals(V, I):
    n = np.zeros_like(V)
    fn = np.cross(V[I[:,1]]-V[I[:,0]], V[I[:,2]]-V[I[:,0]])
    for k in range(3): np.add.at(n, I[:,k], fn)
    l = np.linalg.norm(n, axis=1, keepdims=True); l[l==0]=1
    return n/l
