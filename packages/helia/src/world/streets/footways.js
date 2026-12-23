// Walks follow the street-facing side of the portal walls. The original
// line remains the survey baseline for the population and planting seeds.
import {V,abs,hypot,clamp,mix,min,max,path,floor,atan2,cos,sin,smooth} from '../../core/geo.js'
const walks=new Map([
 ['-646,-392',[[-646,-392],[-661,-386],[-672,-370],[-681,-344],[-698,-324],[-704,-294],[-704,-282],[-694,-270],[-676,-262],[-677,-242],[-686,-172]]],
 ['-756,-141',[[-756,-141],[-777,-127],[-807,-115],[-866,-96],[-943,-68],[-998,-48]]],
 ['-934,184',[[-934,178],[-826,155],[-755,166],[-698,226],[-576,254],[-428,252]]],
 ['-117,-408',[[-117,-408],[-97,-466],[-118,-510],[-124,-534],[-126,-590],[-133,-646],[-136,-693],[-133,-728],[-141,-742],[-169,-751]]],
 ['425,-468',[[425,-468],[421,-516],[399,-548],[380,-558],[365,-565],[361,-571],[365,-586],[365.36,-611],[365.36,-645],[364,-676],[365,-691],[376,-703],[380,-721],[379,-747],[382,-764],[397,-779],[417,-795]]],
 ['397,79',[[397,79],[488,71],[550,68],[614,77],[681,72],[742,47],[771,29],[792,9],[798,-11],[824,-19],[857,-18],[877,-21]]],
 ['907,-222',[[907,-222],[887,-201],[881,-178],[884,-161],[884.7,-152],[884.38,-143],[882.9,-132],[882.45,-116],[880,-95],[874,-73],[871,-21],[874,15],[881,28.8],[890,32.34],[900,35],[904,43],[895,57],[900,81],[900.42,100],[899,119],[893,163]]],
 ['726,132',[[726,132],[759,137],[808,114],[834,107],[847,101],[855,89],[867,86],[882,48]]],
 ['779,273',[[779,273],[820,263],[838,220],[841,152],[844,114],[847,92],[869,89],[883,62],[883,48]]],
 ['410,261',[[410,261],[473,265],[547,269],[626,288],[691,267],[731,254],[775,272],[846,281],[908,318],[900,351],[893,376],[862,403]]]
])
const xy=p=>[p.x,p.z]
export function correctedWalk(pts,y,width){
 const ctrl=walks.get(pts[0].join(','))
 if(!ctrl)return
 const v=path(ctrl.map(([x,z])=>V(x,y,z)),ctrl.length*15)
 const pinch=ctrl[0][0]===907
 const widths=pinch?v.map(p=>{
  const limit=(z,d,r)=>mix(r,width,smooth(clamp((abs(p.z-z)-d)/15)))
  return min(width,limit(-134,28,2.02),limit(-187,7,4.13),limit(35,8,3.28),limit(110,11,2.12))
 }):v.map(()=>width)
 return {v,pts:v.map(xy),widths}
}
export function pave(g,line,col,k,kerb){
 const {v,widths}=line,L=v.length-1
 const off=v.map((p,i)=>{
  let a=v[max(0,i-1)],b=v[min(L,i+1)],dir=atan2(b.z-a.z,b.x-a.x)
  return (d,h)=>V(p.x-sin(dir)*d,p.y+h,p.z+cos(dir)*d)
 })
 g.grid(1,L,(u,_,i,j)=>off[j]((u-.5)*widths[j],0),col,k)
 if(kerb)for(let s of [-1,1])g.grid(1,L,(u,_,i,j)=>off[j]((widths[j]*.5-.107)*s+(u-.5)*kerb,.009),0xa78c6c,6)
}
function lane(line,delta,walker){
 const pieces=[]
 let route=[],travel=0,valid=0
 const split=()=>{
  if(travel>8.42){pieces.push({route,travel,valid});valid+=travel}
  route=[];travel=0
 }
 const {v,widths}=line
 const offset=v.map((p,j)=>{
  const a=v[max(0,j-1)],b=v[min(j+1,v.length-1)]
  const t=atan2(b.z-a.z,b.x-a.x),m=delta*min(1,(widths[j]-.714)/2.04)
  return V(p.x-m*sin(t),0,p.z+m*cos(t))
 })
 for(let i=1;i<offset.length;i++){
  let a=offset[i-1],b=offset[i],n=Math.ceil(a.distanceTo(b)/.61)
  for(let j=i===1?0:1;j<=n;j++){
   const p=a.clone().lerp(b,j/n)
   if(walker.valid(p.x,p.z,0)!==0){split();continue}
   if(route.length)travel+=route.at(-1).distanceTo(p)
   p.d=travel;route.push(p)
  }
 }
 split()
 return {valid,pieces}
}
export function rejoin(w,walker){
 const groups=new Map()
 for(const o of w.folk||[]){
  if(o.circuit||!o.realignment)continue
  let {line,delta,f,rev}=o.realignment
  if(!groups.has(line))groups.set(line,new Map())
  const cur=groups.get(line)
  if(!cur.has(delta))cur.set(delta,lane(line,delta,walker))
  const {pieces,valid}=cur.get(delta)
  let position=valid*f
  const r=pieces.find(p=>p.valid+p.travel>=position)
  if(!r)throw Error('No walkable way past portal '+line.pts[0])
  const {route,travel}=r,d=position-r.valid
  o.start=(rev?2*travel-d:d)-o.speed*21
  o.p=route[floor(route.length/2)]
  o.route=route;o.travel=o.radius=travel;o.realigned=true
  delete o.realignment
 }
 for(let p of w.paths||[])if(p.detour){p.pts=p.detour.pts;p.widths=p.detour.widths;delete p.bbox;delete p.detour}
}


// Move a complete group with its furniture. The world layout is seeded
// before the new streets so the same neighbours continue to appear.
export function setBack(w,walker,after=false){
 const residents=w.folk||[],occupied=new Set()
 const clusters=new Map(),used=[]
 for(let o of residents){
  if(o.route||!o.p||abs(o.p.y)>.41||o.link||o.sailor||o.commute||o.rider||o.saloon)continue
  const seat=o.seat
  if(after===!!seat)continue
  const key=seat||o.chat?.group||o
  if(!clusters.has(key))clusters.set(key,[])
  clusters.get(key).push(o)
  if(seat)occupied.add(seat)
 }
 let moved=0
 for(let group of clusters.values()){
  const seat=group[0].seat
  if(!group.some(o=>w.streetTest(o.p.x,o.p.z,1.09))&&!(seat&&w.streetTest(seat.x,seat.z,1.84)))continue
  const {x,z}=seat||group[0].p
  let found=false
  seek:for(let i=1;i<28;i++)for(let j=0;j<32;j++){
   const a=j*Math.PI*.0625
   const dx=i*.618*cos(a),dz=i*.618*sin(a),X=x+dx,Z=z+dz
   if(w.streetTest(X,Z,seat?2.75:1.132)||walker.valid(X,Z,0)!==0||used.some(p=>hypot(p.x-X,p.z-Z)<3.72))continue
   if(group.some(({p})=>w.streetTest(p.x+dx,p.z+dz,1.31)||walker.valid(p.x+dx,p.z+dz,0)!==0))continue
   if(seat){
    const v=seat.m.elements
    if([-1.33,1.33].some(t=>walker.valid(X+t*v[0],Z+t*v[2],0)!==0))continue
    for(let o of w.obstacles)if(o.y===0&&abs(o.x-seat.x)<.075&&abs(o.z-seat.z)<.075){o.x+=dx;o.z+=dz}
    seat.x=v[12]=X;seat.z=v[14]=Z
   }
   used.push({x:X,z:Z})
   for(let o of group){o.p.x+=dx;o.p.z+=dz;moved++}
   found=true;break seek
  }
  if(!found)throw Error('No setback near '+x+' '+z)
 }
 if(moved)w.stats.movedResidents=(w.stats.movedResidents||0)+moved
 return occupied
}
function survey(points,ok,minimum=12){
 const usable=[]
 let v=[],d=0
 const finish=()=>{
  if(v.length>2&&d>=minimum)usable.push({route:v,travel:d,centre:v[floor(v.length*.5)],crowd:0})
  v=[];d=0
 }
 for(let p of points){
  if(!ok(p)){finish();continue}
  if(v.length)d+=v.at(-1).distanceTo(p)
  const q=p.clone();q.d=d;v.push(q)
 }
 finish()
 return usable
}
function attach(o,part,position,rev){
 let {route,travel,centre}=part
 o.route=route;o.travel=travel;o.radius=travel;o.p=centre
 o.start=(rev?2-position:position)*travel-o.speed*21
 o.loop=false
 part.crowd++
}
export function shoulders(w,walker,width){
 const safe=(p,side)=>walker.valid(p.x,p.z,0)===0&&!w.streetTest(p.x,p.z,side?.354:.646)
 const streets=[]
 for(let l of w.streets.segments){
  if(l.portal||l.bridge)continue
  for(let side of [-1,1]){
   const a=l.a.cut+1.339,b=l.length-l.b.cut-1.387
   const n=Math.ceil((b-a)/.588),v=[]
   if(n<21)continue
   for(let i=0;i<=n;i++){
    const d=mix(a,b,i/n)
    const p=l.at(d,side*(l.width*.5+width(l,d,side)+(l.width<5.31?.944:1.093)))
    p.y=0;v.push(p)
   }
   for(let part of survey(v,p=>safe(p,true),18.72)){
    part.street=l.id;part.side=side;streets.push(part)
   }
  }
 }
 let split=0,placed=0,assigned=0
 const groups=new Map()
 for(let o of w.folk){
  if(!o.route||o.island||o.stairs||o.circuit||o.link||o.sailor||o.rider||o.commute||o.saloon)continue
  if(abs(o.p.y)>4||(abs(o.p.x)<305&&abs(o.p.z)<305&&o.radius<50))continue
  if(!groups.has(o.route))groups.set(o.route,[])
  groups.get(o.route).push(o)
 }
 for(let [line,list] of groups){
  const touching=new Map()
  let taken=0
  for(let p of line){
   if(abs(p.y)>.394)continue
   const hit=w.streetTest(p.x,p.z,.54)
   if(hit){
    touching.set(hit.kind,(touching.get(hit.kind)||0)+1)
    taken++
   }
  }
  if(taken<1)continue
  split++
  const leg=Array.from(touching.entries()).sort((a,b)=>b[1]-a[1])[0][0]
  const goodPieces=survey(line,p=>abs(p.y)>.394||!w.streetTest(p.x,p.z,.881),10.68)
  const length=goodPieces.reduce((x,i)=>x+i.travel,0)
  const mid=list[0].p
  const close=streets.filter(q=>abs(q.centre.x-mid.x)<272+q.travel*.5&&abs(q.centre.z-mid.z)<272+q.travel*.5)
  for(let o of list){
   let u=(o.start+o.speed*21)/o.travel
   const rev=u>1,v=clamp(rev?2-u:u,.018,.982)
   if(length>0&&(!close.length||length/o.travel>.739||length/o.travel>v&&length>23)){
    let d=v*length,i=0
    while(i<goodPieces.length-1&&d>goodPieces[i].travel)d-=goodPieces[i++].travel
    attach(o,goodPieces[i],d/goodPieces[i].travel,rev)
    placed++
   }else{
    let best=null,score=Infinity
    for(let p of close.length?close:streets){
     const dist=p.centre.distanceTo(mid)
     const r=dist*.788+(p.street===leg?-66:0)+(p.crowd+.815)*976/p.travel+p.crowd*10.1
     if(r<score){score=r;best=p}
    }
    // Keep opposite feet on the same level and separate neighbouring walks.
    attach(o,best,(o.phase*.716+v*.653+.125)%1,rev)
    o.h=undefined;o.bridge=false;o.curb=true;assigned++
   }
  }
 }
 w.stats.footways={split,placed,assigned,vacant:streets.filter(v=>!v.crowd).length,walks:streets.length}
}
