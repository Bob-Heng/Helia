import * as T from 'three'
const {abs,min,max,ceil,floor,hypot}=Math
const S=24,cell=q=>floor(q/S),key=(i,j)=>i+j*4096
// Collect only opaque, undeformed surfaces of a useful size. Curved quads
// remain two triangles. Nothing crosses an atrium, a glass pane or a doorway.
function structures(world){
 const map=new Map(),wide=[]
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),d=a.clone()
 const U=a.clone(),N=a.clone(),D=a.clone(),E=a.clone(),F=a.clone()
 let count=0
 const keep=(m,A,B,C,Q)=>{
  let x=min(A.x,B.x,C.x),X=max(A.x,B.x,C.x),z=min(A.z,B.z,C.z),Z=max(A.z,B.z,C.z),y=min(A.y,B.y,C.y),Y=max(A.y,B.y,C.y)
  if(Q){x=min(x,Q.x);X=max(X,Q.x);y=min(y,Q.y);Y=max(Y,Q.y);z=min(z,Q.z);Z=max(Z,Q.z)}
  const radius=hypot(X-x,Y-y,Z-z)*.5
  const g={m,x:(x+X)*.5,y:(y+Y)*.5,z:(z+Z)*.5,r:radius,
   u:(X-x)*.5,h:(Y-y)*.5,v:(Z-z)*.5,p:Q?[A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z,Q.x,Q.y,Q.z]:[A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z],zone:-1}
  count++
  if(radius>48){wide.push(g);return}
  const k=key(cell(g.x),cell(g.z))
  if(!map.has(k))map.set(k,[])
  map.get(k).push(g)
 }
 const good=new Uint8Array(256).fill(1)
 for(let k of [2,9,11,14,16,17,18,25,26,30,31,34,35,36,37,38])good[k]=0
 for(let m of world.chunks){
  const l=m.userData,g=m.geometry
  if(m.isInstancedMesh||l.dynamic||l.deform||l.cabin||l.selfDrive||l.liftCar||l.citizen||l.mat||l.waiting||l.vehicle||l.noShadow||l.layer==='offshore')continue
  if(!g.index||!g.attributes.kind||g.boundingSphere?.radius<1.15||m.position.lengthSq()>0||m.quaternion.w!==1)continue
  const I=g.index.array,P=g.attributes.position.array,K=g.attributes.kind.array
  for(let i=0;i<I.length;i+=3){
   let ia=I[i],ib=I[i+1],ic=I[i+2]
   if(!good[K[ia]]||K[ia]!==K[ib]||K[ib]!==K[ic])continue
   const ja=ia*3,jb=ib*3,jc=ic*3
   const dx=P[jb]-P[ja],dy=P[jb+1]-P[ja+1],dz=P[jb+2]-P[ja+2]
   const ex=P[jc]-P[ja],ey=P[jc+1]-P[ja+1],ez=P[jc+2]-P[ja+2]
   const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex
   const l2=nx*nx+ny*ny+nz*nz
   if(l2<12.89||l2<.358*(dx*dx+dy*dy+dz*dz+ex*ex+ey*ey+ez*ez))continue
   a.fromArray(P,ja);b.fromArray(P,jb);c.fromArray(P,jc)
   const pair=I[i+3]===ia&&I[i+4]===ic&&K[I[i+5]]===K[ia]
   if(pair){
    N.set(nx,ny,nz)
    d.fromArray(P,I[i+5]*3)
    if(abs(N.dot(D.subVectors(d,a)))<.00008*Math.sqrt(l2)&&
      N.dot(U.crossVectors(E.subVectors(c,b),F.subVectors(d,c)))>0&&
      N.dot(U.crossVectors(E.subVectors(d,c),F.subVectors(a,d)))>0&&
      N.dot(U.crossVectors(E.subVectors(a,d),F.subVectors(b,a)))>0){
     keep(m,a,b,c,d);i+=3;continue
    }
   }
   keep(m,a,b,c,null)
  }
 }
 return {wide,map,count}
}
// Each cell stores a conservative lower bound on reciprocal depth. Only
// store rectangles entirely covered by one convex polygon. A thin opening
// through a window, an escalator well or at a join always wins over culling.
export function shelter(world){
 const W=112,H=64,depth=new Float32Array(W*H)
 const P=new T.Matrix4(),e=P.elements
 const X=new Float64Array(8),Y=new Float64Array(8),J=new Float64Array(8)
 const ix=new Float64Array(8),iy=new Float64Array(8),iz=new Float64Array(8)
 const xstep=new Float64Array(8),offset=new Float64Array(8)
 const solids=structures(world),bin=[],far=solids.wide,near=.13
 const focus=new T.Vector3(0,1e5,0)
 let use=false
 const stats={solid:solids.count,wide:far.length,bounds:0,stamps:0,fill:0,skip:0,draws:0,items:0,inst:0,static:0}
 const frustum=new T.Frustum()
 function stamp(v){
  const p=v.p,n=p.length/3
  let count=0,maxZ=0
  for(let k=0,i=0;k<n;k++,i+=3){
   let x=p[i],y=p[i+1],z=p[i+2]
   ix[k]=e[0]*x+e[4]*y+e[8]*z+e[12];iy[k]=e[1]*x+e[5]*y+e[9]*z+e[13];iz[k]=e[3]*x+e[7]*y+e[11]*z+e[15]
   maxZ=max(maxZ,iz[k])
  }
  if(maxZ<=near)return
  let xmin=W,xmax=0,ymin=H,ymax=0
  for(let prev=n-1,k=0;k<n;prev=k++){
   let a=iz[prev]-near,b=iz[k]-near
   if(a*b<0){
    const u=a/(a-b)
    X[count]=(1+(ix[prev]+(ix[k]-ix[prev])*u)/near)*(W*.5)
    Y[count]=(1+(iy[prev]+(iy[k]-iy[prev])*u)/near)*(H*.5)
    J[count++]=1/near
   }
   if(b>=0){
    let t=1/iz[k]
    X[count]=(1+ix[k]*t)*(W*.5)
    Y[count]=(1+iy[k]*t)*(H*.5)
    J[count++]=t
   }
  }
  if(count<3)return
  for(let k=0;k<count;k++){xmin=min(xmin,X[k]);xmax=max(xmax,X[k]);ymin=min(ymin,Y[k]);ymax=max(ymax,Y[k])}
  if(xmax-xmin<1.04||ymax-ymin<1.04)return
  let f=1,D=0
  for(let k=1;k<count-1;k++){
   let d=(X[k]-X[0])*(Y[k+1]-Y[0])-(X[k+1]-X[0])*(Y[k]-Y[0])
   if(abs(d)>abs(D)){f=k;D=d}
  }
  if(abs(D)<.8)return
  const u=f+1,x0=X[0],y0=Y[0]
  const dx=((J[f]-J[0])*(Y[u]-y0)-(J[u]-J[0])*(Y[f]-y0))/D
  const dy=((X[f]-x0)*(J[u]-J[0])-(X[u]-x0)*(J[f]-J[0]))/D
  const C=J[0]+dx*(.5-x0)+dy*(.5-y0)-.519*(abs(dx)+abs(dy))
  let z0=max(0,ceil(ymin+.018)),z1=min(H-1,floor(ymax-1.018))
  let left=0,right=8
  const sign=D>0?1:-1
  for(let prev=count-1,k=0;k<count;prev=k++){
   let a=(Y[prev]-Y[k])*sign,b=(X[k]-X[prev])*sign
   if(abs(a)<.00000002)continue
   let j=a>0?left++:--right
   xstep[j]=-b/a
   offset[j]=X[prev]+(Y[prev]-.5)*b/a+.52*(abs(a)+abs(b))/a-.5
  }
  stats.stamps++
  for(let z=z0;z<=z1;z++){
   let low=0,hi=W-1
   for(let i=0;i<left;i++)low=max(low,xstep[i]*z+offset[i])
   for(let i=right;i<8;i++)hi=min(hi,xstep[i]*z+offset[i])
   if(low>hi)continue
   const r=floor(hi),l=ceil(low),row=W*z
   let a=C+dx*l+dy*z
   for(let i=l;i<=r;i++,a+=dx)if(a>depth[row+i])depth[row+i]=a
  }
 }
 // A clip-space interval containing the object's entire bounding box.
 function visible(x,y,z,w,h,d,frustumOnly=false){
  let dz=x*e[3]+y*e[7]+z*e[11]+e[15],rz=w*abs(e[3])+h*abs(e[7])+d*abs(e[11]),high=dz+rz
  if(high<.008)return false
  let ax=x*e[0]+y*e[4]+z*e[8]+e[12],rx=w*abs(e[0])+h*abs(e[4])+d*abs(e[8])
  if(abs(ax)-rx>high+.01)return false
  let ay=x*e[1]+y*e[5]+z*e[9]+e[13],ry=w*abs(e[1])+h*abs(e[5])+d*abs(e[9])
  if(abs(ay)-ry>high+.01)return false
  if(!use||frustumOnly||dz-rz<near)return true
  let low=dz-rz-.027
  let L=1/low,B=1/high
  let a=(1+(ax-rx)*(ax>rx?B:L))*(W*.5),b=(1+(ax+rx)*(ax< -rx?B:L))*(W*.5)
  let c=(1+(ay-ry)*(ay>ry?B:L))*(H*.5),f=(1+(ay+ry)*(ay< -ry?B:L))*(H*.5)
  let u0=max(0,floor(a-.006)),u1=min(W-1,floor(b+.006)),v0=max(0,floor(c-.006)),v1=min(H-1,floor(f+.006))
  let bound=L*1.0008
  if(u0>u1||v0>v1)return false
  if(depth[((v0+v1)>>1)*W+((u0+u1)>>1)]<bound||depth[v0*W+u0]<bound||depth[v1*W+u1]<bound)return true
  for(let j=v0;j<=v1;j++){
   let k=j*W+u0,end=j*W+u1
   for(;k<=end;k++)if(depth[k]<bound)return true
  }
  return false
 }
 function prepare(camera,active=true){
  let p=camera.position
  P.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(P)
  use=active
  stats.skip=stats.draws=stats.static=stats.items=stats.inst=stats.stamps=0
  if(!active)return
  depth.fill(0)
  if(focus.distanceToSquared(p)>31.36){
   focus.copy(p)
   const i=cell(p.x),j=cell(p.z)
   bin.length=0
   for(let z=j-5;z<=j+5;z++)for(let x=i-5;x<=i+5;x++){
    let a=solids.map.get(key(x,z))
    if(a)for(let o of a)if((o.x-p.x)**2+(o.y-p.y)**2+(o.z-p.z)**2<(o.r+57)**2)bin.push(o)
   }
   for(let o of far)if((o.x-p.x)**2+(o.z-p.z)**2+(o.y-p.y)**2<(o.r+72)**2)bin.push(o)
  }
  stats.bounds=bin.length
  for(let o of bin)if(o.m.visible&&visible(o.x,o.y,o.z,o.u,o.h,o.v,true))stamp(o)
  let n=0
  for(let f=0;f<depth.length;f++)if(depth[f]>0)n++
  stats.fill=n*100/depth.length
 }
 // The original instance buffers remain available to animation, shadow
 // and reflection passes. Only the eye pass uses the compacted transforms.
 const batches=[],fixed=[],revert=[],filtered=[]
 const B=new T.Box3(),m4=new T.Matrix4(),v3=new T.Vector3()
 for(let m of world.chunks){
  const g=m.geometry,d=m.userData
  if(d.citizen||d.cabin||d.selfDrive||d.liftCar||d.vehicle||d.dynamic||d.deform||d.waiting||d.stock)continue
  if(m.isInstancedMesh){
   if(m.count<2||m.instanceColor||m.instanceMatrix.usage===T.DynamicDrawUsage||m.morphTexture)continue
   const c=m.count,s=g.boundingSphere
   if(!m.boundingSphere)m.computeBoundingSphere()
   const bnd=new Float32Array(c*4)
   for(let i=0;i<c;i++){
    m.getMatrixAt(i,m4);v3.copy(s.center).applyMatrix4(m4);v3.toArray(bnd,i*4)
    bnd[i*4+3]=s.radius*m4.getMaxScaleOnAxis()+.025
   }
   const copy=new T.InstancedBufferAttribute(new Float32Array(c*16),16).setUsage(T.DynamicDrawUsage)
   batches.push({m,c,id:new Int32Array(c).fill(-1),copy,bnd,src:m.instanceMatrix,version:-1})
  }else{
   if(!g.boundingBox)g.computeBoundingBox()
   m.updateMatrix()
   B.copy(g.boundingBox).applyMatrix4(m.matrix)
   if(B.isEmpty())continue
   const a=B.min,b=B.max
   fixed.push({m,x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,w:(b.x-a.x)*.5+.018,h:(b.y-a.y)*.5+.018,d:(b.z-a.z)*.5+.018})
  }
 }
 function hide(m){
  m.visible=false;revert.push(m);stats.skip++
 }
 function cut(camera){
  if(cut.disabled)return
  prepare(camera,!cut.noWalls)
  const pos=camera.position,range=world.detailRange||1
  for(let a of fixed){
   const m=a.m
   if(!m.visible)continue
   if(cut.batchesOnly)continue
   if(!visible(a.x,a.y,a.z,a.w,a.h,a.d)){hide(m);continue}
   stats.static++
  }
  if(cut.surfaceOnly)return
  for(let row of batches){
   const {m,c,bnd}=row
   if(!m.visible||m.count!==c||!frustum.intersectsObject(m))continue
   const {src,id,copy}=row
   let count=0,dirty=false
   const b=copy.array,data=src.array,limit=(m.userData.dist||Infinity)*range
   // Close props replace an arbitrary subset of the distant trees and furniture.
   // Expire even the tail of the previous view when no instance is visible now.
   if(row.version!==src.version){id.fill(-1);row.version=src.version}
   for(let i=0,n=0;i<c;i++,n+=4){
    const r=bnd[n+3]
    if(limit!==Infinity&&(bnd[n]-pos.x)**2+(bnd[n+1]-pos.y)**2+(bnd[n+2]-pos.z)**2>(limit+r)**2)continue
    if(!visible(bnd[n],bnd[n+1],bnd[n+2],r,r,r))continue
    if(id[count]!==i){
     dirty=true;id[count]=i
     for(let k=0;k<16;k++)b[count*16+k]=data[i*16+k]
    }
    count++
   }
   stats.items+=c-count;stats.inst+=count
   if(dirty)copy.needsUpdate=true
   if(!count){hide(m);continue}
   if(count===c)continue
   m.instanceMatrix=copy;m.count=count
   filtered.push(row)
  }
 }
 function restore(){
  for(let i=0;i<revert.length;i++)revert[i].visible=true
  for(let i=0;i<filtered.length;i++){
   const q=filtered[i]
   q.m.instanceMatrix=q.src;q.m.count=q.c
  }
  revert.length=filtered.length=0
 }
 function frame(camera){
  camera.updateMatrixWorld()
  P.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 }
 // Reuse the large opaque faces collected for visibility as a single
 // skyline caster. A tiny exhibit, interior fitting or individual reed
 // never needs to be uploaded just to shade a metre of distant pavement.
 function skyline(){
  const lists=[far,...solids.map.values()]
  const casts=o=>{
   const d=o.m.userData
   return o.y+o.h>0&&(d.layer==='sky'||d.layer==='park'||d.layer==='towers'||d.layer==='land')
  }
  let length=0
  for(const list of lists)for(const o of list)if(casts(o))length+=o.p.length===12?18:9
  const pos=new Float32Array(length)
  let j=0
  for(const list of lists)for(const o of list)if(casts(o)){
   const p=o.p
   for(let i=0;i<9;i++)pos[j++]=p[i]
   if(p.length===12){
    for(let i=0;i<3;i++)pos[j++]=p[i]
    for(let i=6;i<12;i++)pos[j++]=p[i]
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  return g
 }
 const people=(x,y,z,s)=>cut.disabled||visible(x,y+1.104*s,z,1.64*s,1.412*s,1.64*s,true)
 return {cut,restore,stats,prepare,visible,frame,people,skyline}
}
