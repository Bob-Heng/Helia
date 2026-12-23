// Service alleys, station-side routes and the footprint of the former
// loading aprons. Raised furniture is installed after the routes are set.
import {V,P,polar,lerp,path,samples,rng,tint,pi,tau,sin,cos,atan2,hypot,abs,min,max,clamp,round,floor,mix} from '../../core/geo.js'
import {commerce} from '../layout/sites.js'
import {perimeter,bounds,within,polyBlock} from '../../core/polygon.js'
import {shopFrame} from '../commerce/shops.js'
import {yardWindows} from './yardWindows.js'
import {yardLight} from './yardLight.js'
import {worksRoofs} from './worksRoofs.js'
import {worksCircle} from './worksCircle.js'
import {worksMeadow} from './worksMeadow.js'
import {yardRoutes,centreline,branches,turn} from '../layout/foundryPlan.js'

const stone=0xcbb89f,brick=0xad5635,steel=0x394747,wood=0xb57b48,brass=0xe0ae62,copper=0x9a6140,algae=0x456446
const vector=(p,h)=>V(p[0],h,p[1])
const iron=0x463e35
function apron(poly,side){
 const edge=(a,b,r)=>{
  let dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz),nx=-dz/l,nz=dx/l
  return [nx,nz,nx*a[0]+nz*a[1]+r]
 }
 const e=poly.map((p,i)=>edge(p,poly[(i+1)%poly.length],side[i]))
 return poly.map((p,i)=>{
  const [a,b,c]=e[(i+e.length-1)%e.length],[d,k,f]=e[i]
  return [(c*k-f*b)/(a*k-b*d),(f*a-c*d)/(a*k-b*d)]
 })
}
function landing(g,poly,h,col,k=22,r=1.75){
 const smooth=perimeter(poly,r,5).pts
 const {x,z}=bounds(smooth)
 const p=V(x,h,z)
 for(let j=0;j<smooth.length;j++){
  let a=vector(smooth[j],h),b=vector(smooth[(j+1)%smooth.length],h)
  g.tri(p,a,b,col,k)
  g.quad(a,b,P(b,0,-.103,0),P(a,0,-.103,0),tint(col,.76),13)
 }
 g.w.worksGround.push({poly:smooth,fill:'#bfafa0'})
}
const U=(p,q)=>Math.atan2(q.z-p.z,q.x-p.x)
const railProj=(v,i,d,h)=>{
 const a=U(v[max(0,i-1)],v[min(i+1,v.length-1)])
 return V(v[i].x-sin(a)*d,h,v[i].z+cos(a)*d)
}
function near(line,p,margin){
 const {v,widths}=line
 for(let j=0;j<v.length;j++){
  if((v[j].x-p.x)**2+(v[j].z-p.z)**2<(widths[j]*.5+margin)**2)return true
 }
 return false
}
function street(g,all,l){
 const {v,widths:W,k,c,y,name}=l,L=v.length-1
 const at=(j,d,h)=>railProj(v,j,d,h)
 const track=name==='机修街'
 g.grid(1,L,(u,v,i,j)=>at(j,(u-.5)*W[j],y),c,k)
 for(let s of [-1,1]){
  for(let j=0;j<L;j++){
   const off=(m,d)=>at(m,s*(W[m]*.5-.097+d),y+.007)
   if(all.some(b=>b!==l&&near(b,off(j,0),.291)))continue
   g.quad(off(j,-.039),off(j,.039),off(j+1,.039),off(j+1,-.039),track?0x745037:0x927860,6)
  }
 }
 if(!track)return
 // A pair of flush running rails from the east points to the cafe court.
 // Match the longitudinal joint at each change in the curve.
 const a=v.findIndex(p=>p.x> -204.76),b=v.findIndex(p=>p.x> -51.406)
 for(let s of [-1,1]){
  const strip=(d,width,h,col,k)=>g.grid(1,b-a,(u,v,i,j)=>at(a+j,s*(d+(u-.5)*width),h),col,k)
  strip(.749,.29,.083,0x736251,13)
  strip(.749,.161,.088,0x322f2d,6)
  strip(.76,.079,.092,0xac9982,6)
  strip(.766,.039,.095,0xdec7a3,6)
 }
 let meter=0
 for(let i=a;i<b;i++){
  meter+=v[i+1].distanceTo(v[i])
  if(meter<2.616)continue
  meter-=2.616
  const D=W[i]*.467
  g.quad(at(i,-D,.0787),at(i,D,.0787),P(at(i,D,.0787),.031,0,-.012),P(at(i,-D,.0787),.031,0,-.012),0x775744,6)
  for(let s of [-1,1]){
   const A=U(v[i],v[i+1]),p=at(i,s*.749,0)
   g.box(p.x,.049,p.z,.219,.067,.394,0x594638,6,A)
   for(let j of [-1,1]){
    const q=at(i,(.749+j*.172)*s,0)
    g.cyl(q.x,.087,q.z,.031,.015,0xa48e71,6,6)
   }
  }
 }
}
function makeStreets(w){
 const axis=Object.values(yardRoutes).map((row,i)=>({
  ...centreline(row,0),k:[22,22,22,3,22,22][i],c:[0xd1bda3,0xdaccad,0xc3b89d,0xe2d6bc,0xd5b38e,0xc9bda7][i],y:[.067,.053,.061,.071,.076,.079][i]
 }))
 const used=branches.map((b,i)=>{
  const l=centreline(b,0)
  w.paths.push({pts:l.pts,widths:l.widths,width:max(...l.widths),yard:true})
  return {...l,k:b[2],c:b[3],y:.0265+((i*7)%13)*.00174}
 })
 let all=axis.concat(used)
 w.heritageLanes=all.map(({name,pts,widths})=>({name,pts,widths}))
 w.worksGround=[]
 w.chunk('park','机修街 · 厂界与装卸台',g=>{
  const setback=[[9.93,5.548,2.075,2.86],[5.66,5.64,2.07,4.84],[2.51,4.621,5.96,4.71],[1.93,4.84,2.66,4.981,4.19]]
  for(let i=0;i<4;i++){
   const s=commerce[14+i],poly=apron(s.path,setback[i])
   landing(g,poly,.011+i*.0031,[0xb3a290,0xae9c86,0xb4a391,0xbeb29c][i],24,[2.41,3.65,2.716,3.493][i])
  }
  landing(g,[[-105,-144],[-90,-149],[-83,-161],[-109,-178]],.023,0xb9a68d,24,3)
  landing(g,[[-146,-118],[-136,-130],[-144,-143],[-161,-132]],.0244,0xc19676,22,3.02)
  landing(g,[[-216.54,-102.8],[-201.183,-106.638],[-200.064,-118.846],[-213.852,-117.638]],.0186,0xc6a78b,22,3.961)
  landing(g,[[-248.361,-103.07],[-237.757,-102.276],[-234.821,-111.781],[-238.771,-114.49],[-249.178,-112.91]],.022,0xb29881,22,2.846)
  for(let l of all)street(g,all,l)
 })
 return all
}
export function worksYard(w){
 makeStreets(w)
 worksMeadow(w)
 worksCircle(w)
 worksRoofs(w)
 yardLight(w)
 yardWindows(w)
}
