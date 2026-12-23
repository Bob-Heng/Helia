// Panto frames for the commuter at the gallery. The dimensions below
// are millimetres relative to the centres of the two eyes in bind space.
import {V,S,pi,tau,samples,sin,cos} from '../../core/geo.js'
export function wearsPanto(id,style){return id===1886&&style===13}
export const opticalParts=['panto','mineral']
export function panto(g,glass){
 const brass=0xcc994f,tip=0x462e28,cell=0x4a2b22
 const point=(x,y,z)=>V(x*.001,1.6757975+y*.001,.13569267+z*.001)
 for(const side of [-1,1]){
  const place=(x,y,z)=>point(x*side,y,z)
  const lens=(t,r=1)=>{
   const u=cos(t*tau),v=sin(t*tau)
   const x=34.15+23.52*r*u*(1+.091*v)
   const y=-2.18+18.21*r*v*(1.086-.086*v*v)
   return place(x,y,29.06-(x-12)*.149+.082*y+1.18*(1-r*r))
  }
  if(glass){
   g.grid(52,8,(u,v)=>lens(side>0?1-u:u,.0001+1.0009*v),0xd6e8ec,S.glass,true)
   continue
  }
  g.tube(samples(56,t=>lens(t)),t=>.00104+.00025*sin(t*tau),brass,S.metal,9,true)
  // Tortoiseshell brow line with a fine lining of brass.
  g.tube(samples(28,t=>lens(.044+.411*t)),t=>.00127+.00043*sin(pi*t),cell,28,10)
  g.tube(samples(10,t=>place(10.83+1.42*sin(pi*t),-3.25-2.6*t,28.71-11.87*t)),.00067,brass,S.metal,6)
  const pad=place(10.18,-6.78,17.16)
  g.ball(pad.x,pad.y,pad.z,.00142,.00377,.0017,0xd5b594,0,12,8)
  const hinge=[place(56.32,3.55,22.52),place(60,4.3,20.6),place(63.4,4.5,18),place(65,4.81,13.05)]
  g.tube(hinge,.00148,cell,28,8)
  const screw=place(64.56,4.76,14.64)
  g.ball(screw.x,screw.y,screw.z,.00205,.00242,.002,brass,S.metal,12,6)
  g.tube([hinge[3],place(68,5.74,-10),place(71.3,6.81,-36),place(75.7,7.98,-61),
   place(79.72,8.23,-74),place(82.32,8.35,-84)],.001,brass,S.metal,9)
  const end=[place(81.91,8.35,-82),place(82.35,8.27,-87.6),place(82.51,8.12,-90.7),place(81.99,6.88,-95),
    place(80.22,2.98,-102),place(78.55,-6.8,-107),place(76.93,-13.23,-112)]
  g.tube(end,t=>.00162+.000326*t,tip,28,9)
  const last=end.at(-1)
  g.ball(last.x,last.y,last.z,.00194,.00194,.00194,tip,28,9,6)
 }
 if(!glass)g.tube(samples(18,t=>point((t-.5)*23.7,2.383+3.21*sin(pi*t),29.157+.975*sin(pi*t))),.00118,brass,S.metal,9)
}
