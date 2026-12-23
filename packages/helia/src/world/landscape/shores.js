import {cityStreets} from '../../transport/roads/corridors.js'
import {jettyOpening} from '../../transport/ferries/berths.js'
import * as T from 'three'
import {V,P,polar,path,lerp,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {islands,crossings,axisM,terminals} from '../layout/delta.js'
import {within,lineHit} from '../../core/polygon.js'
import {guard} from '../architecture/deck.js'
import {offPath} from '../streets/boulevards.js'

export function polygon(g,pts,y,c,k=3){
 const contour=pts.map(p=>new T.Vector2(p[0],p[1]))
 let tri=T.ShapeUtils.triangulateShape(contour,[])
 let v=pts.map(([x,z])=>V(x,y,z))
 for(let [a,b,d] of tri)g.tri(v[a],v[d],v[b],c,k)
}
export function bridge(w,[name,pts,W,type],index){
 const route=path(pts.map(([x,z])=>V(x,0,z)),64)
 const rise=type==='wood'?.65:type==='arch'||type==='double'?3.76:type==='sail'?2.97:2.83
 for(let i=1;i<64;i++)route[i].y=rise*sin(i*pi/64)**2
 w.slopes.push({name,route,half:W*.5-.37,box:{x:route[32].x,z:route[32].z,d:max(...route.map(p=>p.distanceTo(route[32])))+W}})
 function at(i,v=0,h=0){
  let u=route[min(i+1,64)].clone().sub(route[max(i-1,0)]).normalize()
  return P(route[i],-v*u.z,h,v*u.x)
 }
 for(let i=1;i<65;i++){
  let prev=route[i-1],t=route[i]
  for(let m=0;m<3;m++){
   let p=lerp(prev,t,m/3)
   w.disk(0,p.x,p.z,W*.5-.47)
   if(i>1&&i<64)w.floors.at(-1).projection=true
  }
 }
 w.crossingCurves.push(route)
 w.chunk('park',name+' · 公共通行',g=>{
  const c=type==='steel'?0x9d5535:type==='wood'?0x654f38:type==='double'?0xb79354:0xd2e1d7
  g.strip(route,W,c,6,0,-.83)
  g.strip(route,W,type==='wood'?0xb67c48:0xd5c9ae,type==='wood'?4:22,0,.101)
  for(let s of [-1,1]){
   let e=s*(W*.5-.14)
   g.strip(route,.22,type==='wood'?0x674e30:c,6,e,.23)
   g.strip(route,.112,0xf5d598,5,e*.975,.166)
   g.grid(64,1,(u,v,j)=>at(j,s*W*.5,-.84+v*.96),c,6)
   for(let h of [.53,.87,1.35])g.tube(route.map((p,i)=>at(i,e,h)),h===1.35?.085:.038,h===1.35?0x725333:0x797465,6,5)
   for(let i=0;i<=64;i+=2)g.rod(at(i,e,.1),at(i,e,1.35),.066,0x5c6863,6,5)
   if(type==='wood'){
    for(let i=4;i<64;i+=4)g.rod(at(i,e,-3),at(i,e,.36),.22,0x765b3f,4,7)
   }else if(type==='sail'||type==='double'){
    const j=type==='double'?(s===1?18:46):23
    let A=type==='double'?31:25,p=at(j,e,-2.5),q=at(j-5,e*1.46,A)
    g.rod(p,q,.716,c,6,9,.348)
    for(let i=0;i<=64;i+=4){
     if(abs(i-j)<9)continue
     g.rod(at(i,e,.21),lerp(p,q,1-abs(i-23)*.0046),.074,type==='double'?0x794b29:0xf7eee1,6,6)
    }
    g.ball(q.x,q.y,q.z,.33,.34,.33,0xffb249,5,7,4)
   }else{
    const H=type==='steel'?4.87:12.34
    let arch=i=>at(i,e,.09+H*sin(i*pi/64)**.79)
    g.tube(route.map((p,i)=>arch(i)),.39,c,6,7)
    for(let i=1;i<64;i+=3){
     g.rod(at(i,e,.13),arch(i),.099,c,6,5)
     if(type==='steel'&&i<61)g.rod(at(i,e,.13),arch(i+3),.101,c,6,5)
     if(type==='steel'&&i>=22&&i<45&&i%2)g.rod(arch(i),at(i,-e,.09+H*sin(i*pi/64)**.79),.114,c,6,5)
    }
   }
   for(let i of [9,32,56]){
    let p=at(i,e*.926,.126)
    w.instance('park','lamp',p.x,p.y,p.z,.93,0,{dist:142})
    w.fixture(route[i].y,p.x,p.z,.201)
   }
  }
  if(W>10){
   for(let d of [0,.71])g.strip(route,.075,brass,6,d-2.3,.119)
   for(let i=0;i<64;i+=6)g.rod(at(i,-2.23,.133),at(i+3,-2.23,.133),.048,white,0,5)
  }
 })
 w.paths.push({pts:route.map(p=>[p.x,p.z]),width:W,grade:route})
}
export function shores(w){
 if(w.visitor)w.coastSurvey=cityStreets(true)
 const abutments=w.coastSurvey?.spans.flatMap(l=>[...l.samples(0,96,3),...l.samples(l.length-96,l.length,3)])||[]
 w.slopes=[];w.islands=islands;w.crossingCurves=[];w.projectDecks=true
 for(let s of islands)w.chunk('land',s.name+' · 岸线',g=>{
  polygon(g,s.pts,-.027,s.color,s.id===0?22:2)
  let rock=s.id===3
  for(let i=0;i<s.pts.length;i++){
   let a=s.pts[i],b=s.pts[(i+1)%s.pts.length],p=V(a[0],-.018,a[1]),q=V(b[0],-.018,b[1])
   let t=q.clone().sub(p).normalize(),n=V(-t.z,0,t.x)
   const offset=(v,h,d)=>lerp(p,q,v).addScaledVector(n,d).add(V(0,h,0))
   if(rock||s.id===2&&i>=7&&i<=21){
    let N=round(p.distanceTo(q)/5.36)
    for(let j=0;j<N;j++){
     const v=j/N
     let m=offset(v,-1,-.54+.67*sin(j))
     g.ball(m.x,m.y,m.z,2.76,1.03,2.94,0x726c55,13,6,3)
    }
    g.quad(p,q,offset(1,-2.09,-3.64),offset(0,-2.09,-3.64),0x716e48,13)
   }else{
    g.quad(p,q,P(q,0,-2.9,0),P(p,0,-2.9,0),s.id===0?0x944c32:0x877f6e,s.id===0?19:20)
    let l=p.distanceTo(q),W=s.id===0?6.7:4.5
    g.quad(offset(0,.019,0),offset(1,.019,0),offset(1,.019,W),offset(0,.019,W),s.id===0?0xb18356:0xc8bfa6,s.id===0?4:22)
    g.quad(offset(0,.04,-.119),offset(1,.04,-.119),offset(1,.04,.46),offset(0,.04,.46),0xbbb4a7,13)
    for(let j=4;j<l-2;j+=8.83){
     let b=offset(j/l,.065,.787)
     if(s.id===0&&b.x> -683&&b.x< -646&&b.z>134&&b.z<145.53||s.id===0&&abs(b.x+568)<5.689&&b.z>305||jettyOpening(b.x,b.z)||crossings.some(([,p,d])=>p.some((t,k)=>hypot(t[0]-b.x,t[1]-b.z)<d+2.81||k&&lineHit(b.x,b.z,p[k-1],t,d*.5+1.363))))continue
     if(abutments.some(p=>(p.x-b.x)**2+(p.z-b.z)**2<8.52**2))continue
     g.cyl(b.x,.36,b.z,.184,.72,0x38434a,6,7,.121)
     g.cyl(b.x,.69,b.z,.179,.134,j%3<1?0xffc769:0xdab16a,5,8)
    }
   }
  }
 })
 for(let [i,b] of crossings.entries())bridge(w,b,i)
}
