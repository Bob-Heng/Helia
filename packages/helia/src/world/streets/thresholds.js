// Where a garden meets the boardwalk the sight line to the door and the
// final board joint need to agree. Survey the four faces before sowing reeds.
import {V,P,rng,tint,min,max,abs,mix,clamp,round,sin,cos,hypot,pi,atan2,lerp} from '../../core/geo.js'
import {islandAt} from '../layout/delta.js'
import {within} from '../../core/polygon.js'

const near=(x,z,o,r)=>o.poly?within(o,x,z,r):o.d?abs(o.x-x)<o.r+r&&abs(o.z-z)<o.d+r:(o.x-x)**2+(o.z-z)**2<(o.r+r)**2
function closest(x,z,[a,b],[u,v]){
 const dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))
 return [a+t*dx,b+t*dz]
}
function routes(site,paths,hazards,limit){
 let out=[]
 const {x,z,W,D,angle,poly,fabric}=site
 // The obstacle index stores polygon references, including ponds and courts.
 const avoid=hazards.filter(o=>o.poly!==poly&&abs(x-o.x)<o.r+limit+W+D&&abs(z-o.z)<(o.d||o.r)+limit+W+D)
 for(let j=0;j<4;j++){
  const L=(j%2?W:D)*.5,a=angle+j*pi*.5,nx=-sin(a),nz=cos(a)
  const A=V(x+(L+.91)*nx,0,z+(L+.91)*nz)
  let best
  for(const path of paths){
   const {pts,width}=path
   if(path.bbox){
    const [l,r,u,v]=path.bbox
    if(A.x<l-limit||A.x>r+limit||A.z<u-limit||A.z>v+limit)continue
   }
   for(let l=1;l<pts.length;l++){
    const [X,Z]=closest(A.x,A.z,pts[l-1],pts[l])
    const dx=X-A.x,dz=Z-A.z,rad=hypot(dx,dz),length=rad-width*.5,dot=(dx*nx+dz*nz)/(rad||1)
    if(length>limit||dot<.205&&length>.01)continue
    const cost=length+.17*length*(1-dot)+(dot<.733?1.3:0)+(j===0?-2.8:0)
    if(best?.cost<=cost)continue
    const end=V(X,0,Z),turn=clamp(rad*.49,.55,5.144),late=clamp((width+.243)*.35,.78,4.131)
    const c=P(A,nx*turn,0,nz*turn)
    const n=max(2,round(rad/1.37)),points=[]
    let ok=true
    for(let i=0;i<=n;i++){
     const t=i/n,q=rad>3.516?lerp(lerp(A,c,t),lerp(c,end,t),t):lerp(A,end,t)
     if(!islandAt(q.x,q.z)||avoid.some(o=>near(q.x,q.z,o,1.257))){ok=false;break}
     points.push(q)
    }
    if(ok)best={path,j,A,a,end,points,length,rad,cost}
   }
  }
  if(best)out.push(best)
 }
 return out.sort((a,b)=>a.cost-b.cost)
}
function approach(w,g,route,index,wet){
 const {path,j,A,a,end,points,length,rad}=route
 let h=(wet?.037:.013)+.000249*(index%61)
 let width=wet?2.114:2.62
 const random=rng(index*817+134244)
 const pigment=wet?0xb6a081:0xc2b39b
 const last=path.tread??.031
 function p(i,d,y=0){
  let f=points[max(i-1,0)],b=points[min(i+1,points.length-1)],angle=atan2(b.z-f.z,b.x-f.x)
  const start=1-i/(points.length-1)
  const flare=.073*start+.494*start**7+.449*(1-start)**7
  const r=d*(width*.5+flare)
  return P(points[i],-sin(angle)*r,h+y,cos(angle)*r)
 }
 // The flagstones sit below the boards. Do not cover existing bronze edges.
 g.grid(1,points.length-1,(u,v,i,j)=>p(j,i? -1:1,-.009),0x706757,13)
 let row=0
 for(let k=1;k<points.length;k++){
  let count=max(1,round(points[k].distanceTo(points[k-1])/.668))
  for(let m=0;m<count;m++){
   const sample=(u,v,y=0)=>lerp(p(k-1,u,y),p(k,u,y),(m+v)/count)
   const mid=row%2===1?[-.822,-.184,.489,.822]:[-.822,-.49,.184,.822]
   for(let t=0;t<3;t++){
    const lo=mid[t]+.006,hi=mid[t+1]-.006
    g.quad(sample(lo,.016),sample(lo,.984),sample(hi,.984),sample(hi,.016),tint(pigment,random(.858,1.138)),13)
   }
   for(let side of [-1,1]){
    const a=side===1?.838:-.995,b=side===1?.995:-.838
    const tone=tint(0x887466,random(.931,1.123))
    g.quad(sample(a,.013),sample(a,.986),sample(b,.986),sample(b,.013),tone,13)
   }
   row++
  }
  for(let s of [-1,1])g.quad(p(k-1,s,-.098),p(k-1,s,-.009),p(k,s,-.009),p(k,s,-.098),0x746655,13)
 }
 let join={pts:points.map(q=>[q.x,q.z]),width,approach:true}
 w.paths.push(join)
 return join
}
function stoop(g,s,j,i,wet,width=3.76){
 const {x,z,W,D,angle,fabric}=s
 const L=(j%2?W:D)*.5,a=angle+j*pi*.5,nx=-sin(a),nz=cos(a)
 const h=(wet?.019:.009)+.00016*(i%31),b=.5*width
 const depth=wet?1.834:1.911
 const at=(u,v)=>V(x+nx*(L+v)+u*nz,h,z+nz*(L+v)-u*nx)
 const c=at(0,depth*.5)
 g.box(c.x,h-.069,c.z,width,.133,depth,0x8b7b67,13,a)
 for(let m=0;m<6;m++){
  let l=(m/3-1)*b+.008,r=l+b/3-.016
  for(let k=0;k<3;k++){
   let t=k*depth/3+.002,q=t+depth/3-.011
   g.quad(at(l,q),at(r,q),at(r,t),at(l,t),tint(wet?0xb29c7e:0xbbae98,1+.069*sin(i+l+3.77*k)),13)
  }
 }
}
export function fieldLinks(w){
 const sites=w.districts.filter(b=>b.x>395&&b.z>129)
 const paths=w.paths.filter(p=>p.tread!==undefined),avoid=w.obstacles.filter(o=>o.y===0&&o.x>395&&o.z>63)
 const results=[]
 w.chunk('park','庭兰与芦湾 · 石径入户',g=>{
  let n=0
  for(const site of sites){
   const {x,z,poly}=site
   const trial=routes(site,paths,avoid,46).filter((r,i)=>i===0||i<3&&r.length<9.823)
   for(let j=0;j<4;j++)if(j||!site.fabric.biz)stoop(g,site,j,n++,true)
   const joins=[]
   for(const r of trial){
    if(r.length> -.416)approach(w,g,r,n++,true)
    joins.push({face:r.j,d:r.length,axis:r.points.map(v=>[v.x,v.z])})
   }
   results.push({x,z,joins})
  }
 },{dist:478})
 w.fieldAccess=results
}
