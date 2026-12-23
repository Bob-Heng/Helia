// The strip snakes around four rollers. This is a sample viewer, not
// a printing press. Each click advances a whole repeat, without scaling the cloth.
import {V,S,pi,cos,sin,clamp,smooth} from '../../core/geo.js'
export const printNames=['叠潮','莲心','春柳','星菱']
const gold=0xb68650,metal=0x374542,timber=0x86502e,fig=0x4f2f20
const L=1.325,M=1.12,R=.043,H=1.355,depth=.951
const steps=[2*L,R*pi,L+M,R*pi,L+M,R*pi,2*L,3*R*pi]
export const fullLoop=steps.reduce((a,b)=>a+b),repeat=fullLoop/4
const rollers=[[L,H-R,R,-1],[-M,H-R*3,R,1],[L,H-R*5,R,-1],[-L,H-R*3,R*3,-1]]
export function track(d){
 d=((d%fullLoop)+fullLoop)%fullLoop
 for(let j=0;j<8;j++){
  if(d>steps[j]){d-=steps[j];continue}
  if(j%2){
   const [x,y,r,sign]=rollers[(j-1)/2],a=d/r
   const z=j===7?-1:1
   return [x-sign*z*r*sin(a),y+z*r*cos(a),-sign*z*cos(a),-z*sin(a)]
  }
  if(j===0)return [-L+d,H,1,0]
  if(j===2)return [L-d,H-R*2,-1,0]
  if(j===4)return [-M+d,H-R*4,1,0]
  if(j===6)return [L-d,H-R*6,-1,0]
 }
 return [-L,H,1,0]
}
export function textileReader(w,g,origin){
 const {x:X,z:Z}=origin,N=292
 const at=(x,y,z)=>V(x+X,y,z+Z)
 const draw=(x,y,z,width,height,d,c,k=4)=>g.box(x+X,y,z+Z,width,height,d,c,k)
 const path=(i,v,turn)=>(i-.5+v+turn)*repeat+L
 // A reversing idler changes the direction of the return span. Sheaves,
 // keeper pins and the handwheel are all coaxial with the physical shafts.
 let wheels=[]
 for(let [k,[x,y,r,sign]] of rollers.entries()){
  g.rod(at(x,y,-.558),at(x,y,.558),r-.002,timber,4,32)
  for(let q of [-1,1]){
   g.rod(at(x,y,q*.481),at(x,y,q*.523),r+.005,gold,6,18)
   g.rod(at(x,y,q*.485),at(x,y,q*.558),.021,metal,6,12)
   draw(x,y,q*.513,r*2+.068,2*r+.049,.045,metal,6)
  }
  const lever=w.chunk('park','春水染坊 · 花样册转轴 '+k,b=>{
   const pos=(z)=>V(0,0,z)
   const rr=k===3?.135:r*.858
   b.rod(pos(.54),pos(.591),rr*.53,gold,6,14)
   for(let n=0;n<24;n++){
    const a=i=>V(rr*cos(i*pi/12),rr*sin(i*pi/12),.586)
    b.rod(a(n),a(n+1),k===3?.013:.006,gold,6,6)
    if(n%6===0)b.rod(a(n),pos(.586),k===3?.012:.005,fig,4,6)
   }
   if(k===3){
    b.rod(V(rr,0,.58),V(rr,0,.712),.014,metal,6,10)
    b.rod(V(rr,0,.625),V(rr,0,.734),.024,fig,4,10,.028)
    b.ball(rr,0,.732,.025,.025,.018,gold,6,8)
   }
  },{dist:92,dynamic:true})
  lever.position.copy(at(x,y,0))
  wheels.push(lever)
 }
 for(let s of [-1,1]){
  draw(0,1.109,.518*s,2.96,.099,.064,fig)
  draw(0,H-.043,.539*s,2.937,.102,.046,timber)
  draw(0,H+.012,.539*s,2.847,.017,.057,gold,6)
  for(let i=-3;i<=3;i++)draw(i*.272,1.192,.519*s,.048,.212,.064,timber)
  draw(s*1.524,1.194,0,.06,.274,1.113,fig)
 }
 const samples=[]
 for(let i=0;i<4;i++){
  const panel=w.chunk('park','春水染坊 · 花样册 '+printNames[i],b=>{
   b.grid(1,N,(u,v)=>{
    const [x,y]=track(path(i,v,0))
    return at(x,y,(u-.5)*depth)
   },0xfff9ec,S.indigo)
   for(let j=0;j<b.u.length;j+=2){
    b.u[j]=.25*(i+.024+.952*b.u[j]);b.u[j+1]=.863-.726*b.u[j+1]
   }
  },{dist:146})
  // A parked swatch may occupy any part of the loop once it moves.
  panel.geometry.boundingSphere.center.set(X,H-R*3,Z);panel.geometry.boundingSphere.radius=1.84
  samples.push(panel)
 }
 const rack=w.swatch={x:X,z:Z,samples,wheels,turn:0,target:0,from:0,t0:null,index:0,now:0}
 const update=t=>{
  rack.now=t
  if(rack.t0===null)return
  const u=clamp((t-rack.t0)/2.71)
  const value=rack.from+(rack.target-rack.from)*smooth(u)
  const distance=value*repeat
  for(let [i,object] of wheels.entries())object.rotation.z=distance*rollers[i][3]/rollers[i][2]
  for(let [i,object] of samples.entries()){
   const {position,normal}=object.geometry.attributes
   for(let j=0;j<=N;j++){
    let [x,y,dx,dy]=track(path(i,j/N,value))
    for(let side of [0,1]){
     let k=j*2+side
     position.setXYZ(k,X+x,y,Z+depth*(side-.5))
     normal.setXYZ(k,-dy,dx,0)
    }
   }
   position.needsUpdate=true;normal.needsUpdate=true
  }
  rack.turn=value
  if(u===1)rack.t0=null
 }
 rack.advance=(direction,t=rack.now)=>{
  update(t)
  if(rack.t0!==null)return null
  rack.from=rack.turn;rack.target=rack.from-direction
  rack.index=((rack.index+direction)%4+4)%4
  rack.t0=t
  return printNames[rack.index]
 }
 rack.update=update
 w.ticks.push(update)
}
