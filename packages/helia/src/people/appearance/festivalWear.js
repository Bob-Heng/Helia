import {V,Batch,pi,tau,sin,cos,samples,tint} from '../../core/geo.js'
import {Matrix4} from 'three'
const metallic=0xe8b967,ink=0x272333,light=0xf9efd3
export const stageColour=[[.241,.939,.822],[.877,.186,.142],[.501,.356,.868],[.098,.337,.585]]
// Measured hairline height, eye-line pivot and ear offset in bind pose.
// The same pieces fit beneath the individual hair meshes without recasting.
const height=[1789,1674,1828,1722,1616,1812,1719,1662,1787,1693,1756,1770,1700,1789]
const temples=[.093,.091,.091,.103,.084,.093,.094,.11,.09,.112,.091,.09,.095,.092]
const metal=[0x4f9488,0xc75145,0x464474,0x326086]
function fitting(g,j){
 const c=metal[j]
 if(j===1||j===3){
  const point=u=>V(.108*cos(u*pi),.165*sin(pi*u),.011-.048*sin(pi*u))
  for(let v of [-1,1])g.tube(samples(32,u=>point(u).add(V(0,0,.009*v))),.0064,ink,6,7)
  g.tube(samples(19,u=>point(.182+u*.636)),.017,c,28,8)
  for(let s of [-1,1]){
   const a=x=>V(x*s,.001,.011)
   g.rod(a(.086),a(.109),.048,ink,28,16)
   g.rod(a(.109),a(.13),.046,c,6,20,.042)
   g.rod(a(.13),a(.137),.039,metallic,6,20,.037)
   g.rod(a(.137),a(.14),.036,ink,6,20)
   for(let k=-2;k<=2;k++)g.box(.141*s,0,.011+.009*k,.003,.021+.029*cos(k*1.13),.005,k===0?0xffaa91:0x90cfef,27)
  }
  return
 }
 const star=(x,y,z,r)=>{
  let p=(k,v)=>V(x+cos(k*pi/4)*r*(k%2?.253:.77),y+sin(k*pi/4)*r*(k%2?.283:1),z+v)
  for(let n=0;n<8;n++){
   g.tri(V(x,y,z+.007),p(n,0),p(n+1,0),n%2?metallic:light,6)
   g.tri(V(x,y,z-.003),p(n,0),p(n+1,0),c,6)
  }
 }
 g.tube(samples(38,u=>V(.104*cos(u*pi),.169*sin(pi*u)-.006,.026-.041*sin(pi*u))),.005,metallic,6,6)
 for(let s of [-1,1]){
  const base=V(.092*s,.094,.028)
  g.ball(base.x,base.y,base.z,.019,.018,.015,metallic,6,9,5)
  for(let k=0;k<3;k++){
   const q=k*.565+.267
   let spot=(u,v)=>{
    const l=u*(j===0?.104:.076),d=(v-.5)*.047*sin(pi*u)
    return V(s*(.093+sin(q)*l+cos(q)*d),.101+cos(q)*l-sin(q)*d,.027-.101*u*u+.017*sin(pi*v))
   }
   g.grid(9,4,spot,k%2?tint(c,1.49):c,6)
   g.tube(samples(11,u=>spot(u,.5)),.002,metallic,6,4)
  }
  if(j===2){
   const f=u=>V((.115+.052*sin(pi*u))*s,.119-.17*u,.041-.051*u)
   g.tube(samples(17,f),.0023,metallic,6,4)
   let h=f(.996)
   star(h.x,h.y,h.z,.036)
   star(.072*s,.157,.061,.026)
  }
  star(.102*s,.11,.056,.032)
 }
}
export function festivalWear(inst,loads,w){
 const at=new Matrix4(),frame=new Matrix4()
 const keys=['叶响 · 银叶','晚班车 · 监听','观星手札 · 尾星','轨电 · 蓝调']
 for(let [i,key] of keys.entries()){
  const g=new Batch(w)
  fitting(g,i)
  loads.set(key,inst(key,g.geo(),w.mats.main,40))
 }
 return (o,m,root)=>{
  const piece=loads.get(keys[o.mask])
  const k=o.cast,H=height[k]*.001
  const scale=temples[k]/.091
  frame.makeScale(scale,1,1).setPosition(0,H-.157,.026)
  at.multiplyMatrices(root,m[3]).multiply(frame)
  piece.setMatrixAt(piece.count++,at)
 }
}
