import {offshoreWind} from './windfarm.js'
import {palm} from './palms.js'
import {horizon} from './horizon.js'
import {grove} from './botany.js'
import {boulevards,offPath} from '../streets/boulevards.js'
import {noPlant} from '../layout/sites.js'
import {within} from '../../core/polygon.js'
import {Batch,V,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt} from '../../core/geo.js'
import {axis,nodes,wells,pools,pavilions,lifts} from '../layout/plan.js'

function plantKit(w){
 const r=rng(13925)
 grove(w)
 const palmTree=w.template('palm',g=>palm(g,r))
 if(w.visitor){
  const proxy=new Batch(w)
  palm(proxy,rng(13925),true)
  palmTree.farGeo=proxy.geo()
 }
}
function makeTree(w,x,z,r,variant,ang,y=.05){
 let opt={dist:335},key=variant===5?'palm':'tree'+variant
 w.instance('park',key,x,y,z,r,ang,opt)

 w.block(0,x,z,.3*r)
 w.trees.push({x,z,r,variant})
}
function vegetate(w){
 let r=rng(511)
 const busy=(x,z,p=0)=>{
  if(abs(x)<32&&abs(z)<268||abs(x)<14||abs(z)<7)return true
  if(noPlant(x,z,1.84)||!offPath(w,x,z,p*.45))return true
  if((x>185&&x<235&&abs(z+24)<25)||(abs(x+212)<26&&abs(z-158)<23))return true
  if(hypot(x,z-224)<44)return true
  if(wells.some(([a,b])=>abs(a-x)<27&&abs(b-z)<26))return true
  if(pools.some(([a,b,c,d])=>x>a-3&&x<b+3&&z>c-3&&z<d+3))return true
  if(pavilions.some(([a,b])=>hypot(x-a,z-b)<12))return true
  if(nodes.some(n=>hypot(n.x-x,n.z-z)<n.r+6))return true

  if(abs(x)>285&&abs(z)>285&&hypot(abs(x)-260,abs(z)-260)>62)return true
  return w.obstacles.some(o=>o.y===0&&(o.d?within(o,x,z,p+1.42):hypot(x-o.x,z-o.z)<o.r+p+1.18))
 }
 for(let i=0;i<2180&&w.trees.length<645;i++){
  let x=r(-319,319),z=r(-319,319)
  if(busy(x,z,3.46))continue
  let k=r()<.07?4:floor(r(0,4)),a=r(.81,1.71)
  makeTree(w,x,z,a,k,r(0,tau))
  if(i%3===0)for(let n=0;n<3;n++)w.instance('park','shrub',x+r(-2.8,2.8),.045,z+r(-2.8,2.8),r(1,2.3),n,{dist:124})
 }
 for(let s of [-1,1])for(let j=-8;j<=8;j++){
  let z=j*16+2,x=s*32
  if(abs(z+36)<27||abs(z-72)<8||pavilions.some(([a,b])=>hypot(a-x,b-z)<12))continue
  makeTree(w,x,z,r(.87,1.28),j%4===0?4:j%2?5:1,r(0,tau))
  for(let k=0;k<4;k++)w.instance('park','shrub',x+r(-1.74,1.74),.05,z+r(-2.6,2.6),r(.85,1.45),k,{dist:170})
 }
 for(let i=0;i<78;i++){
  let a=tau*i/78,p=polar(V(),281,a)
  if(busy(p.x,p.z))continue
  makeTree(w,p.x,p.z,r(.87,1.37),5,a)
 }
}
function furniture(w){
 w.template('bench',g=>{
  for(let t of [-1,1]){
   g.box(.92*t,.225,0,.16,.45,.59,steel,6)
   g.box(.92*t,.62,-.27,.08,.58,.09,steel,6)
  }
  for(let j=0;j<5;j++)g.box(0,.473,(j-2)*.13,2.58,.09,.114,wood,4)
  for(let j=0;j<3;j++)g.box(0,.64+j*.137,-.27,2.58,.117,.09,wood,4)
 })
 w.template('lamp',g=>{
  g.cyl(0,1.93,0,.077,3.86,0x24675e,6,8,.053)
  g.cyl(0,.34,0,.158,.68,steel,6,8,.102)
  g.cyl(0,3.65,0,.11,.81,0xffefb2,5,10,.22)
  g.cyl(0,4.13,0,.24,.17,white,0,12,.53)
  g.cyl(0,4.24,0,.52,.08,0x244358,7,12)
  g.cyl(0,3.26,0,.13,.09,brass,6,10)
 })
 for(let s of [-1,1])for(let j=-9;j<=9;j++){
  let z=j*15+2
  if(abs(z+36)<23||abs(z-72)<7)continue
  w.instance('park','lamp',s*22.5,.04,z,1,0,{dist:185})
  if(j%2===1||j%2===-1){
   w.instance('park','bench',s*28.8,.04,z,1,-s*pi/2,{dist:154});w.block(0,s*28.8,z,.45,1.29)
  }
 }

}
function landscaping(w){
 w.chunk('park','滨水花圃与步行带',g=>{
  for(let s of [-1,1]){
   const grove=w.visitor&&s===-1?[[-196,-185.21],[-175.05,-84]]:[[-196,-84]]
   for(let [a,b] of [...grove,[27,66],[78,158]]){
    const x=s*30.65
    g.box(x,.187,(a+b)/2,2.84,.37,b-a,cream,13)
    g.box(x,.399,(a+b)/2,2.72,.081,b-a-.18,0x366641,2)
    w.block(0,x,(a+b)/2,1.42,(b-a)/2)
    for(let j=a+1.45;j<b;j+=2.92){
     w.instance('park','flowers',s*30.15,.41,j,1,1.57,{dist:93})
     w.instance('park','shrub',s*31.45,.42,j,1.25,1.7,{dist:130})
    }
   }
   g.box(s*25.5,.022,8,9,.028,390,0xeedfc1,3)
   for(let t of [-1,1])g.box(s*25.5+t*3.99,.041,8,.103,.018,390,0xb48958,6)
  }
  const tile=(x,z,w,d,h,col=0xdecfb3)=>g.box(x,h-.068,z,w,.136,d,col,3)
  tile(0,189,76,8,.048)
  tile(0,-221,51,49,.041)
  tile(0,233,56,78,.035)
  for(let [x,z] of wells){
   for(let s of [-1,1]){
    tile(x,z+s*24,54,4,.05)
    tile(x+s*25.5,z,3,44,.05)
   }
  }
  g.cyl(0,.036,-36,44,.052,0xe7d6b4,3,72)
  for(let r of [21,26,33,43])g.band(0,.069,-36,r,r+.37,brass,6,72)
  g.cyl(0,.023,222,42,.053,0xe0cfae,3,72)
  for(let r of [29,36,40])g.band(0,.059,222,r,r+.24,0xad885a,0,72)
  for(let [a,b,c,d] of pools){
   let x=(a+b)*.5,z=(c+d)*.5
   for(let s of [-1,1]){
    g.box(x,.15,s<0?c:d,b-a+.54,.34,.55,white,13)
    g.box(s<0?a:b,.15,z,.55,.34,d-c,white,13)
   }
   w.block(0,x,z,(b-a)/2+.19,(d-c)/2+.19)
  }
 })
 w.chunk('park','镜池',g=>{
  for(let [a,b,c,d] of pools)g.quad(V(a,.183,c),V(a,.183,d),V(b,.183,d),V(b,.183,c),0x29bdb8,11)
 },{mat:'water',noShadow:true})
 const fountain=(g,z,fine=g)=>{
   // Keep the petals and the water arches at any distance. The bolts,
   // ribs, individual droplets and ripples belong to this pool alone.
   let r=z===47?3.3:7.85
   g.cyl(0,.31,z,r+.56,.56,white,23,72)
   g.cyl(0,.66,z,r,.14,0x328484,6,72)
   g.ring(0,.686,z,r+.39,.049,brass,6,96)
   g.ring(0,.288,z,r+.568,.083,0xe4bc68,6,96)
   for(let j=0;j<16;j++){
    let a=j*tau/16
    let arc=(u,t)=>polar(V(0,.56,z),r*(.09+.935*t),a+.22*sin(t*pi)*(u-.5)*2+.56*t,r*(sin(t*pi)*.46+.235*t+.15*abs(u-.5)))
    g.grid(8,24,arc,j%2?white:brass,6)
    for(let u of [0,.5,1])fine.tube(samples(19,t=>arc(u,t)),u?.031:.051,u===.5?0x9a7448:0xffd17a,6,6)
    for(let k=1;k<9;k++)fine.tube(samples(6,u=>arc(u,k/9)),.024,0xcda566,6,5)
    let p=polar(V(0,0,z),r+1.78,a)
    for(let l=0;l<2;l++){
     let b=polar(p,(r*.54+l*.57),a)
     let jet=t=>P(lerp(p,b,t),0,.195+4*t*(1-t)*(1.51+l*.51),0)
     if(!l){
      // The two arcs leave a common bronze rose, just above the mirror.
      g.cyl(p.x,.169,p.z,.144,.077,0x354e48,6,16)
      g.cyl(p.x,.207,p.z,.11,.023,0xb29658,6,16)
      g.ring(p.x,.222,p.z,.087,.007,0x6a5235,6,18,1,5)
      for(let k=0;k<5;k++){
       let q=polar(p,.124,a+tau*k/5,.209)
       fine.cyl(q.x,q.y,q.z,.008,.009,0x726853,6,6)
      }
     }
     let rr=rng(1275*j+3421*l+z)
     g.tube(samples(34,t=>jet(t)),t=>.029+.021*t+.006*sin(47*t),0xa6d9e1,31,6)
     for(let k=0;k<28;k++){
      let t=rr(.38,1.012),d=rr(.018,.14)*t,h=rr(-.128,.061)*t,q=polar(jet(t),d,rr(0,tau),h)
      fine.ball(q.x,q.y,q.z,.016,.031,.016,0xb8e0df,31,4,3)
     }
     for(let k=0;k<3;k++)fine.ring(b.x,.19,b.z,.189+k*.167,.018,0xacdace,31,16,1,4)
    }
   }
   g.ball(0,r*.67,z,r*.26,r*.26,r*.26,0xffad34,6,56,36)
 }
 const basins=[47,119,-153]
 if(w.visitor)for(const z of basins){
  const fine=new Batch(w)
  w.chunk('park','水中日冕',g=>fountain(g,z,fine))
  w.addBatch('park','日冕 · 金线与水珠',fine,{dist:89,noShadow:true})
 }
 else w.chunk('park','水中日冕',g=>{for(const z of basins)fountain(g,z)})
}
export function environment(w){
 plantKit(w);furniture(w)
 w.chunk('land','澄屿 · 公园基底',g=>{
  const rect=(a,b,c,d)=>{
   if(w.visitor){a=max(a,-329.781);b=min(b,329.781);c=max(c,-329.781);d=min(d,329.781)}
   g.box((a+b)/2,-.19,(c+d)/2,b-a,.37,d-c,0x80a64d,2)
  }
  rect(-260,260,-330,-103);rect(-260,105,-103,-94);rect(117,260,-103,-94);rect(-260,260,-50,50);rect(-260,260,94,330)
  for(let s of [-1,1]){
   rect(-260,-168,s*72-22,s*72+22);if(s>0)rect(-120,120,50,94);else{rect(-120,105,-94,-91);rect(117,120,-94,-91);rect(-120,120,-91,-50)};rect(168,260,s*72-22,s*72+22)
   rect(s*295-35,s*295+35,-260,260)
   for(let t of [-1,1]){
    const a=(s>0?(t>0?0:3):t>0?1:2)*pi/2
    g.band(s*260,-.005,t*260,70,0,0x86b74e,2,20,a,a+pi/2)
    g.band(s*260,-.005,t*260,70,70,cream,13,20,a,a+pi/2,-3)
    g.band(s*260,.01,t*260,64,70,0xe5c296,4,20,a,a+pi/2)
    g.band(s*260,.38,t*260,69.2,70,white,0,20,a,a+pi/2)
   }
   if(s<0)g.box(0,-1.48,-329.5,520,3.72,1,white,13)
   else{
    // Slot through the white capstone where the F1 footbridge meets the island.
    for(let [a,b] of [[-260,204.6],[219.4,260]])g.box((a+b)/2,-1.48,329.5,b-a,3.72,1,white,13)
    g.box(212,-1.659,329.5,14.798,3.27,1,white,13)
   }
   g.box(329.5*s,-1.48,0,1,3.72,520,white,13)
   g.box(0,-.017,326.4*s,520,.067,5.72,cream,4)
   g.box(326.4*s,-.017,0,5.72,.067,520,cream,4)
  }
 })
 w.chunk('offshore','浅湾',g=>{
  for(let s of [-1,1]){
   g.box(s*1781,-1.84,0,3042,.32,6604,0x238d9e,11)
   g.box(0,-1.84,s*1781,520,.32,3042,0x238d9e,11)
  }
 },{mat:'water',noShadow:true})
 let r=rng(7821)
 horizon(w)
 offshoreWind(w)
}
export function landscape(w){
 landscaping(w);boulevards(w);vegetate(w)
}
