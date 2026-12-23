// Two people should begin to make room before their sleeves touch. Build a
// short curve of lateral displacement from their nominal routes. Both walkers
// and both feet use the same encounter, independent of camera frame rate.
import {V,cos,sin,clamp,smooth,abs,max,min,hypot,floor} from '../../core/geo.js'
const rate=6,block=30,guard=8,kernel=11,margin=guard+kernel+1
const span=block+2*margin+1,frameCount=span-2*kernel-2
const traceCache=new WeakMap(),peerCache=new WeakMap()
const ref=V()
const ready=o=>o.route&&!o.stairs
function trace(o,k,locate,drift){
 let t=traceCache.get(o)
 if(t&&t.k===k)return t
 if(!t){
  t={x:new Float64Array(span),z:new Float64Array(span),y:new Float64Array(span),angle:new Float32Array(span)}
  traceCache.set(o,t)
 }
 t.k=k
 for(let i=0;i<span;i++){
  const time=(k+i-margin)/rate
  locate(o,time,ref)
  if(o.route)drift(o,time,ref)
  t.x[i]=ref.x;t.z[i]=ref.z;t.y[i]=ref.y;t.angle[i]=ref.rot
 }
 return t
}
const gate=(a,b,x)=>smooth(clamp((x-a)/(b-a)))
const curve=Float32Array.from({length:2*kernel+1},(_,i)=>{
 const dt=(i-kernel)/rate
 return dt>0?gate(1.836,.274,dt):gate(-1.68,-.193,dt)
})
const dx=new Float64Array(span),dz=new Float64Array(span)
function plan(a,b,k,locate,drift){
 const A=trace(a,k,locate,drift),B=trace(b,k,locate,drift)
 const moveB=!!ready(b),bike=a.mode==='cycle'||b.mode==='cycle'
 const r=b.commute?1.056:bike?1.039:.821+(a.carry?.06:0)+(b.carry?.059:0)
 const range=r*r+.17
 for(let j=0;j<span;j++){
  dx[j]=A.x[j]-B.x[j];dz[j]=A.z[j]-B.z[j]
 }
 let best=null
 for(let j=1;j<span-1;j++){
  if(abs(A.y[j]-B.y[j])>.422)continue
  const x=dx[j],z=dz[j],d2=x*x+z*z
  if(d2>range)continue
  let vx=dx[j+1]-dx[j-1],vz=dz[j+1]-dz[j-1]
  let length=hypot(vx,vz)
  if(length<.079){
   vx=sin(A.angle[j]);vz=cos(A.angle[j]);length=1
  }
  const sx=vz/length,sz=-vx/length
  const lateral=x*sx+z*sz,forward=abs(x*sz-z*sx)
  // A shared centreline always gets the same traffic rule, even when two
  // opposite travellers happen to hit exactly the same sample.
  const sign=a.route===b.route||lateral>-.022?1:-1
  const gap=r-sign*lateral
  if(gap<=0)continue
  const weight=gap*gate(max(.81,r),bike?.46:.302,forward)
  if(weight<.0001)continue
  if(!best)best={x:new Float32Array(frameCount),z:new Float32Array(frameCount),val:new Float32Array(frameCount)}
  for(let h=-kernel;h<=kernel;h++){
   const i=j-(kernel+1)-h
   if(i<0||i>=frameCount)continue
   let score=weight*curve[h+kernel]
   if(score<=best.val[i])continue
   best.val[i]=score
   best.x[i]=sign*sx*score;best.z[i]=sign*sz*score
  }
 }
 if(!best)return null
 // A short symmetric convolution removes changes of the nearest predicted
 // point at bends. The two neighbours receive complementary displacements.
 function filter(v){
  let q=new Float32Array(v.length)
  for(let i=2;i<v.length-2;i++)q[i]=(v[i-2]+4*v[i-1]+6*v[i]+4*v[i+1]+v[i+2])/16
  return q
 }
 const w=!moveB?1:a.circuit&&!b.circuit?.237:b.circuit&&!a.circuit?.763:.5+.255*Math.tanh((a.speed-b.speed)*2.3)
 return {start:k-guard,x:filter(best.x),z:filter(best.z),w}
}
function pair(a,b,k,locate,drift){
 let record=peerCache.get(a)
 if(!record||record.k!==k)peerCache.set(a,record={k,pairs:new WeakMap()})
 const dict=record.pairs
 if(dict.has(b))return dict.get(b)
 const result=plan(a,b,k,locate,drift)
 dict.set(b,result)
 return result
}
function cubic(v,i,f){
 let a=v[i-1],b=v[i],c=v[i+1],d=v[i+2]
 return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
}
export function steer(o,p,t,look=false){
 const paths=o.pass
 if(!paths?.length)return
 let x=0,z=0,ux=0,uz=0
 for(let m=0;m<paths.length;m+=2){
  const q=paths[m],w=paths[m+1]
  let at=clamp(t*rate-q.start,3,q.x.length-4.001),i=floor(at),f=at-i
  x+=cubic(q.x,i,f)*w;z+=cubic(q.z,i,f)*w
  ux+=(cubic(q.x,i+1,f)-cubic(q.x,i-1,f))*.5*rate*w
  uz+=(cubic(q.z,i+1,f)-cubic(q.z,i-1,f))*.5*rate*w
 }
 if(x*x+z*z+ux*ux+uz*uz<.000000001)return
 const axis=cos(p.rot),across=sin(p.rot)
 const scale=gate(.26,.96,p.swing)
 const side=x*axis-z*across,front=x*across+z*axis
 const along=.36*Math.tanh(front/.36)
 const slip=clamp(side,-1.024,1.024)
 p.x+=scale*(along*across+slip*axis);p.z+=scale*(along*axis-slip*across)
 const yaw=.43*Math.tanh((ux*axis-uz*across)/(.57*o.speed))
 p.rot+=yaw*scale
 if(look&&p.action){
  const a=p.action
  a.gaze=clamp(a.gaze-.244*slip*scale-.132*yaw,-.576,.576)
  a.turn+=.084*scale*slip
 }
}
export function encounters(queue,cells,t,locate,drift){
 const k=floor(t*rate/block)*block
 for(const a of queue){
  if(a.pass)a.pass.length=0
 }
 for(const a of queue){
  if(!ready(a))continue
  const p=a.here,key=floor(p.x/4.2)+4096*floor(p.z/4.2)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const others=cells.get(key+i+j*4096)
   if(!others)continue
   for(let b of others){
    if(a===b||b.stairs||b.saloon||b.commute&&!a.island||b.rider||b.sailor)continue
    if(a.island&&b.island)continue
    if(ready(b)&&b.walkId<a.walkId)continue
    const q=b.here
    if(abs(p.y-q.y)>.53)continue
    let x=p.x-q.x,z=p.z-q.z
    if(x*x+z*z>17.64)continue
    const event=pair(a,b,k,locate,drift)
    if(!event)continue
    ;(a.pass??=[]).push(event,event.w)
    if(ready(b))(b.pass??=[]).push(event,event.w-1)
   }
  }
 }
 for(let o of queue)if(o.pass?.length)steer(o,o.here,t,true)
}
