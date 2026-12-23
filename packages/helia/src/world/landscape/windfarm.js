import {V,P,polar,samples,white,pi,tau,sin,cos,min,abs,clamp,smooth} from '../../core/geo.js'
import {coast} from './horizon.js'
// Fixed foundations stand below mean low water, with gangway, ladder and ring deck.
// Instances share a tower but each rotor gets its own shaft, orientation and phase.
const ochre=0xe1a232,ceramic=0xf0eee3,bolt=0x475050
function machine(g){
 g.cyl(0,-1.91,0,3.25,14.2,ochre,6,32,2.96)
 g.cyl(0,-3.12,0,3.29,2.49,0x5a4d36,13,32)
 g.cyl(0,36.91,0,2.41,66.18,ceramic,0,28,1.345)
 g.cyl(0,5.811,0,2.462,1.22,ochre,6,30,2.419)
 for(let h of [25.3,47.5,65.4])g.ring(0,h,0,2.484-.0163*h,.044,0xc2c7bb,6,30,1,5)
 g.cyl(0,4.57,0,4.149,.281,0x8b8476,6,32)
 for(let j=0;j<12;j++){
  const a=j*pi/6
  const p=polar(V(),4.042,a,4.695)
  g.rod(p,P(p,0,1.142,0),.057,ochre,6,6)
  g.rod(polar(V(),2.806,a,3.272),P(p,0,-.272,0),.121,ochre,6)
 }
 for(let y of [5.2,5.81])g.tube(samples(40,t=>polar(V(),4.042,.148+(tau-.296)*t,y)),.065,ochre,6,6)
 for(let s of [-1,1]){
  g.cyl(4.127,1.873,s*.543,.088,7.893,ochre,6,8)
  g.cyl(4.127,1.251,s*1.27,.193,5.651,bolt,0,8)
 }
 for(let i=0;i<21;i++)g.rod(V(4.135,i*.314-1.721,-.58),V(4.135,i*.314-1.721,.58),.054,0xffc746,6,6)
 g.cyl(0,68.45,0,1.766,.593,0x606767,6,28)
 g.ball(0,70,-1.03,2.147,1.97,5.26,white,0,24,12)
 g.box(0,69.99,-1.41,3.497,2.71,6.612,ceramic)
 for(let s of [-1,1]){
  g.box(s*1.754,69.68,-1.44,.048,.391,6.602,0x127975,6)
  for(let k=0;k<9;k++)g.box(s*1.786,70.359,-4.115+.228*k,.057,.69,.121,bolt,6)
 }
 g.cyl(0,72.249,-3.03,.088,2.589,bolt,6,6)
 g.ball(0,73.61,-3.03,.224,.23,.23,0xff633c,5)
 g.rod(V(0,70,2.53),V(0,70,4.9),1.476,bolt,6,22,1.021)
}
function propeller(g){
 g.ball(0,0,.445,1.94,1.94,2.381,ceramic,0,28,14)
 for(let j=0;j<3;j++){
  const a=tau*j/3,dx=cos(a),dy=sin(a)
  g.rod(V(.684*dx,.684*dy,0),V(2.66*dx,2.66*dy,0),.976,0xc8ccc4,6,16,.741)
  // Rigid airfoil sections with a tapered chord and pre-bend toward the sea.
  const blade=(u,v)=>{
   const t=2*pi*u,twist=.342*(1-v)**2+.058
   const span=2.063+34.73*v,chord=(1.112+3.037*smooth(clamp(v*4.16)))*(1-.896*v)
   const x=(.465*cos(t)-.014-.071*v)*chord
   const z=sin(t)*(.414+.174*cos(t))*chord*(.539-.371*v)
   const sweep=x*cos(twist)-z*sin(twist)+.479*v*v
   return V(span*dx-dy*sweep,span*dy+dx*sweep,z*cos(twist)+x*sin(twist)+1.624*v*v)
  }
  for(let [a,b,c] of [[0,.925,ceramic],[.925,.955,0xbb6c40],[.955,1,ceramic]]){
   g.grid(14,a?2:18,(u,v)=>blade(u,a+(b-a)*v),c,0,true)
  }
  for(let i=0;i<14;i++)g.tri(blade(i/14,1),blade((i+1)/14,1),blade(.25,.998),white)
 }
}
export function offshoreWind(w){
 w.template('turbine',machine)
 w.windFarm=[]
 // The lee edge of a reclamation is also an obstacle. Leave open water around
 // turbine foundations and keep the channels between the three arrays clear.
 for(let j=0;j<24;j++){
  let a=(j%8)*.119+(j<8?-.511:j<16?2.674:4.27)
  let radius=min(1290+52*cos(j*3),coast(a)-186)
  for(let block of w.distantQuays){
   const dx=cos(a)*block.dx+sin(a)*block.dz,dz=cos(a)*block.dz-sin(a)*block.dx
   const at=radius*dx-block.xblock
   if(abs(at)<block.r+83&&dz>0)radius=min(radius,(block.zblock-225)/dz)
  }
  const p=polar(V(),radius,a)
  const yaw=-.472+.083*sin(3.713*j),scale=1.012+.103*cos(1.776*j)
  w.instance('offshore','turbine',p.x,0,p.z,V(1,scale,1),yaw)
  const rotor=w.chunk('offshore','海上风场',propeller,{noShadow:true,dynamic:true})
  rotor.position.set(p.x+sin(yaw)*4.787,70*scale,p.z+cos(yaw)*4.787)
  rotor.rotation.order='YXZ';rotor.rotation.y=yaw
  const rate=.629+.159*cos(a-.61)+.047*sin(j*3.436)
  w.ticks.push(t=>rotor.rotation.z=-t*rate+j*2.016)
  w.windFarm.push({p,rotor,yaw,scale,rate})
 }
}
