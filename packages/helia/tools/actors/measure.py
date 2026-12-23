"""Retarget selected CMU trajectories into compact metric local curves.
Only the reduced joint measurements ship with the city. No proprietary DCC
tools or network services are used at playback. See the motion credits.
"""
from pathlib import Path
import argparse, json, re
import numpy as np
from scipy.spatial.transform import Rotation as Rot
from scipy.ndimage import gaussian_filter1d as filter1
from scipy.signal import find_peaks

root=Path(__file__).resolve().parents[2]
DATA=root/'work/traces'
hz=120
def euler(a):
    return Rot.from_euler('xyz',a,degrees=True).as_matrix()
def mul(r,v):
    return np.einsum('...ij,...j->...i',r,v)
def unit(v):
    return v/np.maximum(.000001,np.linalg.norm(v,axis=-1,keepdims=True))
def yaw(v):
    return np.arctan2(v[...,0],v[...,2])
def unyaw(beta):
    return Rot.from_euler('y',-np.asarray(beta)).as_matrix()
def xyz(x):
    return np.array(x.split(),float)
def length(v):
    return np.linalg.norm(v,axis=-1)
def decode(key):
    text=(DATA/(key[:2]+'.asf')).read_text('latin1')
    scale=.0254/float(re.search(r':units.*?length\s+([\d.]+)',text,re.S)[1])
    layout={}
    info,order=text.split(':hierarchy',1)
    for item in info.split(':bonedata')[-1].split('begin')[1:]:
        keyvals={k:v.strip() for k,v in re.findall(r'^\s*(\w+)[ \t]+(.*)$',item,re.M)}
        axes,keyName=keyvals['axis'].split()[:3],keyvals['name']
        mat=euler(np.array(axes,float))
        direction=xyz(keyvals['direction'])*float(keyvals['length'])*scale
        dof=['xyz'.index(v[1]) for v in keyvals.get('dof','').split()]
        layout[keyName]=(mat,direction,dof)
    frames={}
    for line in (DATA/(key+'.amc')).read_text('latin1').splitlines():
        if not line.strip() or not line[0].islower():continue
        joint,values=line.strip().split(' ',1)
        frames.setdefault(joint,[]).append(xyz(values))
    raw=np.array(frames['root'])
    N=len(raw)
    positions={'root':raw[:,:3]*scale}
    rotations={'root':euler(raw[:,3:])}
    for line in order.strip().splitlines():
        names=line.split()
        if len(names)<2:continue
        source=names[0]
        for b in names[1:]:
            C,d,dof=layout[b];joint=np.zeros((N,3))
            if dof:
                joint[:,dof]=np.array(frames[b])
            world=rotations[b]=rotations[source]@C@euler(joint)@C.T
            positions[b]=positions[source]+world@d
    return N,positions,rotations
def survey(key):
    n,p,r=decode(key)
    f=p['root'][-1]-p['root'][0]
    orient=yaw(r['root'][:,:,2])
    print(key,n,'duration',round(n/hz,3),'travel',f.round(2),'orient',np.rad2deg(np.percentile(np.unwrap(orient),[0,50,100])).round(1))
    print('height quantiles', {b:np.quantile(p[b][:,1],[.01,.99]).round(2).tolist() for b in ('lfoot','ltibia','lfemur','root','lowerneck','head','lhand')})
    if key[0]!='0':return
    for side in 'lr':
        ankle=p[side+'tibia']
        speed=length(np.gradient(ankle,axis=0)*hz)
        d=mul(unyaw(yaw(f)),ankle-p['root'])[:,2]
        print(side, 'reach peaks',find_peaks(d,distance=73)[0], 'plant starts',np.flatnonzero((speed[1:]<=.45)&(speed[:-1]>.45))+1,
          'heel near support',np.flatnonzero((ankle[1:,1]<.106)&(ankle[:-1,1]>=.106))+1)
# A trail stores pelvis translation, root / thorax / head yaw, pitch and roll,
# and left and right upper arm, forearm and palm directions. Feet and seat
# contacts are solved separately for each body shape in the runtime.
def extract(key,start,end,samples,gait=False):
    n,p,r=decode(key)
    window=slice(start,end)
    if gait:
        heading=yaw((p['root'][end]-p['root'][start]))
    else:
        heading=np.median(np.unwrap(yaw(r['root'][window,:,2])))
    local=unyaw(heading)
    rows=[]
    position=p['root']@local.T
    # Extract weight shifts, not the large displacement of a captured step.
    if gait:
        zero=position[start]+(position[end]-position[start])*np.arange(-start,n-start)[:,None]/(end-start)
        pos=position-zero
        y=position[:,1]
        pos[:,1]=y-np.median(y[window])
    else:
        pos=position-np.median(position[window],axis=0)
        pos[:,2]*=.32
    pos[:,:]*=.889
    rows.append(pos)
    for bone in ('root','thorax','head'):
        angles=np.unwrap(Rot.from_matrix(local@r[bone]).as_euler('YXZ'),axis=0)
        angles-=np.median(angles[window],axis=0)
        rows.append(angles)
    for side in 'lr':
        for a,b in [('clavicle','humerus'),('humerus','wrist'),('wrist','fingers')]:
            direct=unit(p[side+b]-p[side+a])
            rows.append(direct@local.T)
    data=np.column_stack(rows)
    data=filter1(data,sigma=2.4 if gait else 2.86,axis=0)
    x=np.linspace(0,1,samples,endpoint=False)
    at=(end-start)*x+start
    def at_time(offset=0):
        return np.column_stack([np.interp(at+offset,np.arange(n),d) for d in data.T])
    def ease(a):
        a=a.clip(0,1)
        return a*a*(3-2*a)
    clip=at_time()
    # Blend overlapping tails, retaining a full derivative on either side of a seam.
    cross=14 if gait else 52
    lead=(.5*ease(1-(at-start)/cross))[:,None]
    tail=(.5*ease(1-(end-at)/cross))[:,None]
    clip=clip*(1-lead-tail)+at_time(end-start)*lead+at_time(start-end)*tail
    if gait:clip[:,:3]-=clip[:,:3].mean(axis=0)
    return dict(length=samples,period=round((end-start)/hz,6),
                data=np.rint(10000*clip).astype(int).ravel().tolist())

def soles():
    """Build the support function of the trainers around the talocrural pivot."""
    import gzip
    path=root/'content/actors'
    blob=gzip.decompress((path/'actors.gz').read_bytes())
    out={}
    for m in json.loads((path/'actors.json').read_text(encoding='utf8')):
        n=m['vertices']
        verts=np.frombuffer(blob,'<f4',n*3,offset=m['offset']+m['verts']).reshape(-1,3)
        left=verts[(verts[:,1]<.088)&(verts[:,0]>0)]-m['pivot'][9]
        pitch=np.linspace(-.32,1.32,83)
        h=left[:,1:2]*np.cos(pitch)-left[:,2:]*np.sin(pitch)
        out[m['id']]=np.rint((-h.min(axis=0)-m['pivot'][9][1])*1e5).astype(int).tolist()
    return out

def pack():
    cues={'walk':('07_01',61,193,48,True),'browse':('08_04',197,356,48,True),
          'stride':('08_05',104,242,48,True),
          'listen':('18_08',78,2012,338),'story':('19_08',78,2012,338),
          'bench':('18_12',78,1187,184)}
    table={k:extract(*v) for k,v in cues.items()}
    table['sole']=soles()
    out=root/'content/actors/cues.json'
    out.write_text(json.dumps(table,separators=(',',':')),encoding='utf-8')
    for k in cues:
        a=np.array(table[k]['data']).reshape(-1,30)*.0001
        print(k,a.shape,'peak offset',np.abs(a[:,:3]).max(axis=0).round(3),'max seam',round(np.abs(a[0]-a[-1]).max(),4))
    print(out.name,out.stat().st_size)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description='Compile local measurement data for Helia')
    parser.add_argument('--inspect',action='store_true')
    if parser.parse_args().inspect:
        for a in sorted(DATA.glob('*.amc')):
            if a.stat().st_size:survey(a.stem)
    else:
        pack()
