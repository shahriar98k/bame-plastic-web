import json,numpy as np,sys
from scipy import ndimage
E=json.load(open('ep.json'))
s=open('web/game1.js',encoding='utf-8',errors='replace').read().split('\n')
D=json.loads(s[1][s[1].index('{'):s[1].rindex('}')+1])
roads=[r[1] for r in E['r']]+[r[1] for r in D['r']]
ZONES=[[-4100,-2780,-4500,-2760],[-3900,-1900,-2760,-250],[-1900,-150,-1900,900],[-1900,1000,-300,1400]]
EXC=[[-2745,-2230,-3590,-3095],[150,300,275,378],[180,440,372,580],[-4170,-3855,-8600,-8340]]
SPX,SPZ=120,105;MIND=50;STEP=10
# segments
A=[];B=[]
for p in roads:
    for i in range(0,len(p)-3,2): A.append(p[i:i+2]);B.append(p[i+2:i+4])
A=np.array(A);B=np.array(B);AB=B-A;L2=(AB**2).sum(1)+1e-9
def nearest(x,z):
    q=np.array([x,z]);t=np.clip(((q-A)*AB).sum(1)/L2,0,1);P=A+AB*t[:,None];d=np.hypot(*(P-q).T);i=d.argmin();return d[i],P[i]
# quick distance via raster (10 m) for ok-mask, exact nearest only at ends
x0,z0,res=-4400,-4600,10;dist=np.load('dist.npy')
def d(x,z):
    ix=int((x-x0)/res);iz=int((z-z0)/res)
    return dist[iz,ix] if 0<=ix<dist.shape[1] and 0<=iz<dist.shape[0] else 0
met=np.array(E['m'][0]).reshape(-1,2)
def metro_d(x,z): return np.hypot(met[:,0]-x,met[:,1]-z).min()
def inZ(x,z): return any(r[0]<x<r[1] and r[2]<z<r[3] for r in ZONES)
def inE(x,z,m=60): return any(r[0]-m<x<r[1]+m and r[2]-m<z<r[3]+m for r in EXC)
def ok(x,z): return inZ(x,z) and not inE(x,z) and d(x,z)>=MIND and metro_d(x,z)>60
# runs per line
def runs(axis,c):
    out=[];cur=None
    rng=np.arange(z0+5,z0+dist.shape[0]*res-5,STEP) if axis=='v' else np.arange(x0+5,x0+dist.shape[1]*res-5,STEP)
    for t in rng:
        x,z=(c,t) if axis=='v' else (t,c)
        if ok(x,z):
            if cur is None: cur=[t,t]
            else: cur[1]=t
        else:
            if cur and cur[1]-cur[0]>=60: out.append(cur)
            cur=None
    if cur and cur[1]-cur[0]>=60: out.append(cur)
    return out
def extend(axis,c,t,sgn):
    # step outward until near a road; return (t_end, snapped_point or None)
    for k in range(1,16):
        tt=t+sgn*k*STEP;x,z=(c,tt) if axis=='v' else (tt,c)
        if d(x,z)<=STEP*1.5:
            dd,P=nearest(x,z)
            if dd<25: return tt,P
        if inE(x,z,10) or metro_d(x,z)<35: return t,None
    return t,None
V=[];H=[]
for c in np.arange(-4400+SPX*0.37,1800,SPX):
    for r in runs('v',c): V.append(dict(c=c,r=r))
for c in np.arange(-4600+SPZ*0.41,1600,SPZ):
    for r in runs('h',c): H.append(dict(c=c,r=r))
# build graph: nodes keyed by rounded coords
nodes={};edges=[]  # edge=(n1,n2,w)
def nid(x,z):
    k=(round(x,1),round(z,1))
    if k not in nodes: nodes[k]={'p':k,'road':False}
    return k
def addrun(axis,c,r,idx):
    t0,t1=r
    e0,P0=extend(axis,c,t0,-1);e1,P1=extend(axis,c,t1,1)
    pts=[]
    pw=lambda t:(c,t) if axis=='v' else (t,c)
    # crossings with perpendicular runs
    cross=[]
    for q in (H if axis=='v' else V):
        if not any(a<=c<=b for a,b in [q['r']]): continue
        t=q['c']
        if t0<=t<=t1: cross.append(t)
    ts=sorted(set([t0,t1]+cross))
    ends=[]
    seq=[]
    if P0 is not None: seq.append(('road',tuple(P0)))
    for t in ts: seq.append(('n',pw(t)))
    if P1 is not None: seq.append(('road',tuple(P1)))
    w=12 if idx%3==0 else 9
    for a,b in zip(seq,seq[1:]):
        n1=nid(*a[1]);n2=nid(*b[1])
        if a[0]=='road':nodes[n1]['road']=True
        if b[0]=='road':nodes[n2]['road']=True
        if n1!=n2: edges.append([n1,n2,w,axis,c])
for i,v in enumerate(V): addrun('v',v['c'],v['r'],i)
for i,h in enumerate(H): addrun('h',h['c'],h['r'],i)
# prune dangling leaves
changed=True
while changed:
    changed=False
    deg={}
    for e in edges:
        for n in e[:2]: deg[n]=deg.get(n,0)+1
    keep=[]
    for e in edges:
        bad=any(deg[n]==1 and not nodes[n]['road'] for n in e[:2])
        if bad: changed=True
        else: keep.append(e)
    edges=keep
# merge edges per (axis,c) into polylines through shared nodes
from collections import defaultdict
lines=defaultdict(list)
for e in edges: lines[(e[3],e[4],e[2])].append(e)
out=[];tot=0
for key,es in lines.items():
    # chain
    es.sort(key=lambda e:(e[0][1] if key[0]=='v' else e[0][0]) if True else 0)
    cur=[es[0][0],es[0][1]]
    for e in es[1:]:
        if e[0]==cur[-1]: cur.append(e[1])
        else: out.append((key[2],cur));cur=[e[0],e[1]]
    out.append((key[2],cur))
final=[]
for w,ch in out:
    pts=[]
    for (a,b) in zip(ch,ch[1:]):
        L=np.hypot(b[0]-a[0],b[1]-a[1]);n=max(1,int(round(L/30)))
        for k in range(n):
            pts+=[round(a[0]+(b[0]-a[0])*k/n,1),round(a[1]+(b[1]-a[1])*k/n,1)]
    pts+=[round(ch[-1][0],1),round(ch[-1][1],1)]
    if len(pts)>=4: final.append([w,pts]);tot+=sum(np.hypot(pts[i+2]-pts[i],pts[i+3]-pts[i+1]) for i in range(0,len(pts)-3,2))
json.dump(final,open('streets.json','w'))
print('polylines',len(final),'km',round(tot/1000,1),'V runs',len(V),'H runs',len(H),'nodes',len(nodes))
