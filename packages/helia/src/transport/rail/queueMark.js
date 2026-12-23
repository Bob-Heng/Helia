// Thin platform wayfinding in the finish of the terrazzo. Keep the central
// arrow pointing away from the train, between the two end-of-queue marks.
// The original slab surface is at -29.001. Expose 1.36 mm of the insert.
import {V,pi,cos,sin} from '../../core/geo.js'
const base=-29.003
const delta=V(0,.00336,0)
export function queueMark(g,x,s,colour){
 const stamp=(side,points)=>{
  const c=points.map(([d,t])=>V(x+d*side,base,72+s*t))
  // Everyone sees the painted top face, on both sides of the island.
  const u=c[1].clone().sub(c[0]),v=c[2].clone().sub(c[0])
  if(u.cross(v).y>0)c.reverse()
  g.prism(c,delta,colour,0)
 }
 for(let side of [-1,1]){
  const a=.034,b=.194,m=.244
  stamp(side,[[0,5.686],[m,5.972],[b,6.014],[0,5.786]])
  stamp(side,[[0,5.786],[a,5.786+a*(6.014-5.786)/b],[a,6.375],[0,6.375]])
  // Radius of the inside corner is one brush width. Adjacent pieces share
  // their edges in plan and there are no coplanar crossing rectangles.
  const X=1.152,Z=5.834
  stamp(side,[[1.028,Z],[1.096,Z],[1.096,6.421],[1.028,6.421]])
  const bend=(r,i)=>[X-r*cos(pi*i/12),Z-r*sin(pi*i/12)]
  for(let i=0;i<6;i++)stamp(side,[bend(.124,i),bend(.056,i),bend(.056,i+1),bend(.124,i+1)])
  stamp(side,[[X,5.71],[1.389,5.71],[1.389,5.778],[X,5.778]])
 }
}
