# Account 2: inner streets for Dhanmondi (denser), Mohammadpur, Mirpur. Port of account 1's genstreets.py,
# same rules (empty blocks only, 9/12 m streets, away from landmarks + metro + existing roads, snapped ends, no dead ends).
# Differences: zones/spacing per area, own distance raster over this region, exact point-to-segment metro distance, existing BPROADS counted as roads.
import json,re,sys,numpy as np
from scipy import ndimage
from collections import defaultdict
ROOT=sys.argv[1] if len(sys.argv)>1 else '.'
L=open(ROOT+'/game1.js',encoding='utf-8',errors='replace').read().split('\n')
J=lambda s:json.loads(s[s.index('{'):s.rindex('}')+1])
D=J(L[1]);EP=J(L[2])
rj=open(ROOT+'/dhaka-roads.js',encoding='utf-8').read()
BR=json.loads(rj[rj.index('=')+1:rj.rindex(');') if ');' in rj else rj.rindex(']')+1].replace('window.BPROADS=','')) if False else None
m=re.search(r'window\.BPROADS=(\[.*\]);?\s*$',rj,re.S);BR=json.loads(m.group(1).replace("'",'"'))
roads=[r[1] for r in EP['r']]+[r[1] for r in D['r']]+[r[1] for r in BR]
EXC=[[-2745,-2230,-3590,-3095],[150,300,275,378],[180,440,372,580],[-4170,-3855,-8600,-8340]]
# zones: [x0,x1,z0,z1], spacing x, spacing z, min distance to any road (banani/gulshan: zones run north to z=-6800 where the real areas are; the game's own road data ends near z=-4450, so north of that every street is generated)
ZONES=[('dhanmondi',[-3780,-3200,-1160,-560],70,60,26),('mohammadpur',[-5600,-4700,-3100,-2300],120,105,50),('mirpur',[-4800,-3700,-8900,-6300],120,105,50),('banani',[-900,0,-6800,-3700],110,100,45),('gulshan',[0,1300,-6800,-3700],130,115,55)]
STEP=10;X0,Z0,RES=-5800,-9100,10;NX,NZ=720,860
# distance raster (metres to nearest road centre line)
grid=np.ones((NZ,NX),bool)
for p in roads:
    for i in range(0,len(p)-3,2):
        a=np.array(p[i:i+2]);b=np.array(p[i+2:i+4]);n=max(2,int(np.hypot(*(b-a))/4))
        for t in np.linspace(0,1,n):
            x,z=a+(b-a)*t;ix=int((x-X0)/RES);iz=int((z-Z0)/RES)
            if 0<=ix<NX and 0<=iz<NZ: grid[iz,ix]=False
dist=ndimage.distance_transform_edt(grid)*RES
def d(x,z):
    ix=int((x-X0)/RES);iz=int((z-Z0)/RES)
    return dist[iz,ix] if 0<=ix<NX and 0<=iz<NZ else 0
A=[];B=[]
for p in roads:
    for i in range(0,len(p)-3,2):A.append(p[i:i+2]);B.append(p[i+2:i+4])
A=np.array(A,float);B=np.array(B,float);AB=B-A;L2=(AB**2).sum(1)+1e-9
def nearest(x,z):
    q=np.array([x,z]);t=np.clip(((q-A)*AB).sum(1)/L2,0,1);P=A+AB*t[:,None];dd=np.hypot(*(P-q).T);i=dd.argmin();return dd[i],P[i]
met=np.array(EP['m'][0],float).reshape(-1,2);MA=met[:-1];MB=met[1:];MAB=MB-MA;ML2=(MAB**2).sum(1)+1e-9
def metro_d(x,z):
    q=np.array([x,z]);t=np.clip(((q-MA)*MAB).sum(1)/ML2,0,1);P=MA+MAB*t[:,None];return np.hypot(*(P-q).T).min()
def inE(x,z,mg=60):return any(r[0]-mg<x<r[1]+mg and r[2]-mg<z<r[3]+mg for r in EXC)
final=[];summary=[]
for name,Z,SPX,SPZ,MIND in ZONES:
    inZ=lambda x,z:Z[0]<x<Z[1] and Z[2]<z<Z[3]
    ok=lambda x,z:inZ(x,z) and not inE(x,z) and d(x,z)>=MIND and metro_d(x,z)>60
    def runs(axis,c):
        out=[];cur=None
        rng=np.arange(Z[2]+5,Z[3]-5,STEP) if axis=='v' else np.arange(Z[0]+5,Z[1]-5,STEP)
        for t in rng:
            x,z=(c,t) if axis=='v' else (t,c)
            if ok(x,z):
                if cur is None:cur=[t,t]
                else:cur[1]=t
            else:
                if cur and cur[1]-cur[0]>=60:out.append(cur)
                cur=None
        if cur and cur[1]-cur[0]>=60:out.append(cur)
        return out
    def extend(axis,c,t,sgn):
        for k in range(1,16):
            tt=t+sgn*k*STEP;x,z=(c,tt) if axis=='v' else (tt,c)
            if d(x,z)<=STEP*1.5:
                dd,P=nearest(x,z)
                if dd<25:return tt,P
            if inE(x,z,10) or metro_d(x,z)<35:return t,None
        return t,None
    V=[];H=[]
    for c in np.arange(Z[0]+SPX*0.37,Z[1],SPX):
        for r in runs('v',c):V.append(dict(c=c,r=r))
    for c in np.arange(Z[2]+SPZ*0.41,Z[3],SPZ):
        for r in runs('h',c):H.append(dict(c=c,r=r))
    nodes={};edges=[]
    def nid(x,z):
        k=(round(x,1),round(z,1));nodes.setdefault(k,{'road':False});return k
    def addrun(axis,c,r,idx):
        t0,t1=r;e0,P0=extend(axis,c,t0,-1);e1,P1=extend(axis,c,t1,1)
        pw=lambda t:(c,t) if axis=='v' else (t,c)
        cross=[q['c'] for q in (H if axis=='v' else V) if q['r'][0]<=c<=q['r'][1] and t0<=q['c']<=t1]
        seq=[]
        if P0 is not None:seq.append(('road',tuple(P0)))
        for t in sorted(set([t0,t1]+cross)):seq.append(('n',pw(t)))
        if P1 is not None:seq.append(('road',tuple(P1)))
        w=12 if idx%3==0 else 9
        for a,b in zip(seq,seq[1:]):
            n1=nid(*a[1]);n2=nid(*b[1])
            if a[0]=='road':nodes[n1]['road']=True
            if b[0]=='road':nodes[n2]['road']=True
            if n1!=n2:edges.append([n1,n2,w,axis,c])
    for i,v in enumerate(V):addrun('v',v['c'],v['r'],i)
    for i,h in enumerate(H):addrun('h',h['c'],h['r'],i)
    ch=True
    while ch:
        ch=False;deg={}
        for e in edges:
            for n in e[:2]:deg[n]=deg.get(n,0)+1
        keep=[]
        for e in edges:
            if any(deg[n]==1 and not nodes[n]['road'] for n in e[:2]):ch=True
            else:keep.append(e)
        edges=keep
    lines=defaultdict(list)
    for e in edges:lines[(e[3],e[4],e[2])].append(e)
    out=[]
    for key,es in lines.items():
        es.sort(key=lambda e:e[0][1] if key[0]=='v' else e[0][0]);cur=[es[0][0],es[0][1]]
        for e in es[1:]:
            if e[0]==cur[-1]:cur.append(e[1])
            else:out.append((key[2],cur));cur=[e[0],e[1]]
        out.append((key[2],cur))
    km=0;n0=len(final)
    for w,chn in out:
        pts=[]
        for a,b in zip(chn,chn[1:]):
            Ln=np.hypot(b[0]-a[0],b[1]-a[1]);n=max(1,int(round(Ln/30)))
            for k in range(n):pts+=[round(a[0]+(b[0]-a[0])*k/n,1),round(a[1]+(b[1]-a[1])*k/n,1)]
        pts+=[round(chn[-1][0],1),round(chn[-1][1],1)]
        if len(pts)>=4:final.append([w,pts]);km+=sum(np.hypot(pts[i+2]-pts[i],pts[i+3]-pts[i+1]) for i in range(0,len(pts)-3,2))
    summary.append((name,len(final)-n0,round(km/1000,1),len(V),len(H)))
json.dump(final,open('streets_a2.json','w'));print(summary)
