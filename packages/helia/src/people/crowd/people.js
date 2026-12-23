import {concourseLife} from './stationLife.js'
import {skyRiders} from '../../transport/rail/elevatedLine.js'
import {throughPassengers} from '../../transport/rail/islandService.js'
import {passengerTimetables,platformAisles} from '../../transport/rail/platform.js'
import {V,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt,atan2} from '../../core/geo.js'
import {axis,nodes,mLinks,glazedLinks,placementExclusions} from '../../world/layout/plan.js'
import {axisM} from '../../world/layout/delta.js'
import {atriumFloors} from '../../world/commerce/atrium.js'
import {Walker} from '../../transport/walking/walk.js'
import {shopFrame} from '../../world/commerce/shops.js'

/** Survey a continuous sidewalk at construction time, splitting the route where a physical barrier or turnstile supersedes it. */
export function population(w){
 const b=new Walker(w),r=rng(519207),list=[],style=()=>floor(r(0,14))
 const avoid=p=>placementExclusions.some(q=>abs(q.y-p.y)<.8&&(q.x-p.x)**2+(q.z-p.z)**2<2.36)
 function idle(x,z,y,angle,mode='idle',v={},check=true){
  let p=V(x,y,z)
  if(check&&b.valid(x,z,y)!==y||avoid(p)&&check)return
  list.push({p,s:style(),a:angle,mode,scale:r(.912,1.038),phase:r(0,tau),...v})
 }
 function run(points,y,count,width=1.5,opts={}){
  let {mode='walk',surface=false,loop=false,off=0}=opts
  let pts=points.map(p=>Array.isArray(p)?V(p[0],y,p[1]):p),n=pts.length
  // Equal travel time per metre, even where the architectural spline has unequal control intervals.
  if(n<2)return
  let sub=clamp(Math.ceil(width/.793),1,min(9,count)),len=0
  for(let j=1;j<n;j++)len+=pts[j-1].distanceTo(pts[j])
  for(let tr=0;tr<sub;tr++){
   let delta=(tr-(sub-1)*.5)*width/sub+off
   let route=[],parts=[],travel=0,valid=0
   function end(){
    if(travel>4.5){parts.push({route,travel,valid});valid+=travel}
    route=[];travel=0
   }
   for(let k=1;k<n;k++){
    let a=pts[k-1],d=pts[k],dx=d.x-a.x,dz=d.z-a.z,len=hypot(dx,dz)
    if(len<.001)continue
    let steps=Math.ceil(len/.795)
    for(let j=k===1?0:1;j<=steps;j++){
     let m=j/steps,x=mix(a.x,d.x,m)-dz/len*delta,z=mix(a.z,d.z,m)+dx/len*delta,h=mix(a.y,d.y,m)
     let pt=V(x,h,z)
     if(!surface&&b.valid(x,z,h)!==h){end();continue}
     if(route.length)travel+=route.at(-1).distanceTo(pt)
     pt.d=travel
     if(opts.grade)pt.deck=mix(opts.grade[k-1].y,opts.grade[k].y,m)
     route.push(pt)
    }
   }
   end()
   if(!parts.length)continue
   // The plan also carries the vertical profile of a bridge. Resolve it
   // after distributing the available frontage, preserving actor ids.
   if(opts.grade)for(const {route} of parts)for(const p of route)p.y=p.deck
   let density=valid/len
   let N=clamp(round((count-tr)/sub+.11),1,max(1,floor(valid/1.68)))
   if(density<.61)N=max(1,round(density*N))
   for(let j=0;j<N;j++){
    let f=valid*(j+r(.16,.81))/N,part=parts.find(p=>p.travel+p.valid>=f)
    let {route,travel}=part
    // Keep the source promenade and lane on fragments. New shops can
    // bend the same lane even when other districts gain or lose walkers.
    if(!route.source&&w.visitor&&mode==='walk'&&y===0)route.source={x:pts[0].x,z:pts[0].z,lane:tr}
    let rev=(tr+j)%2===1,speed=mode==='cycle'?r(3.27,4.38):mode==='jog'?r(2.11,2.84):r(.92,1.57)
    const stairs=opts.stairs
    if(stairs)speed*=.592
    let origin=f-part.valid
    let start=(rev&&!loop?travel*2-origin:origin)-speed*21
    // Routes are shared by the people on each lane. The bounding circle permits a cheap early rejection.
    let index=speed>=2?mode==='cycle'?floor(r(1,4)):r()<.5?1:2:style()
    let mid=route[floor(route.length/2)]
    const realignment=opts.line?{line:opts.line,delta,f:f/valid,rev}:null
    list.push({s:index,realignment,route,stairs,h:opts.h,p:mid,radius:travel,loop:loop&&parts.length===1,travel,start,speed,mode,scale:r(.862,1.063),phase:r(0,tau),bag:mode==='walk'&&index%3===0&&r()<.7,group:opts.name,bridge:!!(opts.grade||opts.bridge)})
   }
  }
 }
 const walk=(p,n,W=2.43,y=0,mode='walk')=>run(p,y,n,W,{mode})
 // Heavy retail flows follow the street line rather than the old orthogonal grid.
 walk([[-198,141],[-154,144],[-107,144],[-63,144],[-35,144]],46,5.42)
 walk([[-36,144],[-107,141.4],[-141,141.7],[-183,139.1]],13,1.76)
 walk([[31,144],[57,142],[83,136],[106,133],[132,132],[151,134],[181,141],[211,151],[265,157]],65,5.82)
 walk([[82,135],[101,133],[131,132],[154,135],[194,146]],22,4.36)
 walk([[64,135],[105,129],[145,129],[171,135],[190,143],[227,152]],17,2.53)
 for(let x of [-72,-144,144,214])walk([[x,96],[x,125],[x,150],[x,188]],13,2.23)
 walk([[-94,135.57],[-116,135.76],[-136,135.63]],6,1.31,6)
 walk([[-81,152.52],[-124,152.29]],7,1.43,6)
 for(let x of [-126.8,-100])walk([[x,136],[x,152]],3,1.66,6)
 run([[-206,-110],[-165,-120],[-126,-139],[-100,-150],[-50,-170]],0,22,3.11,{line:w.paths.find(b=>b.detour?.name==='机修街')?.detour})
 walk([[48,-193],[59,-171],[73,-128],[74,-103]],24,2.76)
 walk([[110,-80],[111,-69],[137,-71],[184,-72]],17,2.831)
 walk([[94,-109],[94,-139],[92,-166]],13,2.28)
 for(let a of [-1,1]){
  walk([[a*25.8,-210],[a*25.8,-167],[a*25.8,-110],[a*26,-57],[a*28,-31]],23,4.3)
  walk([[a*26,24],[a*26,96],[a*25.8,165],[a*27,193]],27,4.46)
  walk([[a*74,0],[a*110,0],[a*185,-2],[a*228,-10]],14)
  walk([[a*31,146],[a*31,80],[a*31,21]],4,1.76,0,'cycle')
  for(let z of [-72,72])walk([[a*23,z],[a*72,z],[a*123,z]],15,3.26)
 }
 for(let p of w.paths){
  if(p.pts.length<5||p.width>18)continue
  let [x,z]=p.pts[0],central=abs(x)<321&&abs(z)<324
  if(central&&(z>85&&z<193||abs(z)===72))continue
  let length=0
  for(let i=1;i<p.pts.length;i++)length+=hypot(p.pts[i][0]-p.pts[i-1][0],p.pts[i][1]-p.pts[i-1][1])
  let n=round(length*(central?.036:x>378&&z>157?.021:.031))
  if(n>1)run(p.pts,0,n,min(p.width*.55,2.74),{h:p.tread,grade:p.grade,line:p.detour})
  if(length>185&&p.width>=6.21&&r()<.52)run(p.pts,0,2,1.41,{mode:'cycle',off:-1.83,line:p.detour})
 }

 for(let a of glazedLinks){
  let [p,q]=a.map(i=>V(nodes[i].x,18,nodes[i].z))
  run([lerp(p,q,.147),lerp(q,p,.147)],18,5,2.22)
 }
 for(let v of w.footpaths)run(v,18,6,2.27)
 for(let [i,v] of w.crossingCurves.entries())run(v,0,i===3?13:i%2?4:6,2.21,{surface:true,bridge:true})
 for(let [a,c] of mLinks){
  let p=V(nodes[a].x,-5,nodes[a].z),q=V(nodes[c].x,-5,nodes[c].z)
  let linked=w.passages.find(s=>s.a===a&&s.b===c)
  run(linked?.curve||[lerp(p,q,.066),lerp(q,p,.066)],-5,linked?8:12,linked?2.8:4.6)
 }
 for(let x of axisM){
  for(let s of [-1,1]){
   const base=list.length
   walk([[x-37,72+s*5.87],[x+37,72+s*5.87]],9,1.48,-29)
   platformAisles(list.slice(base),x,s,w.visitor)
  }
  for(let z of [66,78])for(let d of [-25,-16,-11,11,15,21])idle(x+d,z+r(-.27,.31),-29,z>72?0:pi,'idle',{platform:{side:z>72?1:-1,station:x},wearable:z>72&&d===-16?'timepiece':null})
 }
 for(let y of atriumFloors){
  let n=y===0||y===-5?9:6
  walk([[98,-87],[111,-87],[122,-87],[122,-96],[122,-110]],n,1.9,y)
  walk([[100,-91],[100,-102],[100,-111],[111,-112],[120,-112]],max(3,n-2),1.74,y)
  for(let x of [106,115])idle(x,-90.25,y,pi,'idle')
  // Let customers stand in the recess rather than on the passing line.
  if(y<6)idle(y< -5?121:124.284,-101,y,y< -5?.66:1.427,'shop')
 }
 for(let f of w.steps){
  if(f.y===0&&f.y2===6&&f.half<2||f.y===0&&f.y2===10.2||f.y<0&&r()<.37){
   let d=V(f.dx*f.len,f.y2-f.y,f.dz*f.len)
   let p=V(f.x,f.y,f.z)
   run([p,p.clone().add(d)],f.y,f.half>3?3:2,min(2.26,f.half),{surface:true,stairs:f.y<f.y2?f:null})
  }
 }
 for(let s of [-1,1]){
  walk([[-95,s*122],[-79,s*122],[-57,s*122]],7,1.15,32)
  walk([[-23+s*26,-725],[-23+s*26,-773]],7,2.74,10.2)
  walk([[6+s*12,-522],[6+s*13,-606],[6+s*11,-687],[6+s*8,-719]],31,4.5,10.2)
  walk([[s*27,-518],[s*28,-590],[s*27,-686],[s*28,-765]],18,4.07)
  walk([[638+s*10,-46],[638+s*10,-199]],18,3.38,10.2)
  for(let t of [42,76])walk([[638+t*s,-52],[638+t*s,-129],[638+t*s,-204]],19,4.81)
  for(let z of [-61,-101,-143])walk([[638+s*51,z],[638+s*99,z]],6,2.24)
 }
 walk([[-711,72],[-678,72],[-656,72],[-611,72]],19,3.07,10.2)
 walk([[637,62],[637,-37],[638,-125],[638,-207]],36,4.12,10.2)
 walk([[514,55],[594,72],[641,72],[728,53]],20,4.06)
 walk([[-692,-61],[-547,-60],[-408,-62]],44,5.21)
 walk([[-685,-200],[-551,-204],[-440,-200]],42,4.6)
 walk([[-686,-157],[-602,-153],[-488,-151],[-401,-159]],26,4.422)
 walk([[-657,109],[-523,108],[-428,99]],22,4.72)
 walk([[-869,43],[-772,55],[-729,68]],8,1.78)
 walk([[797,-127],[827,-130],[861,-129],[892,-125],[954,-116],[982,-109]],48,4.08)
 walk([[791,-59],[841,-60],[867,-55],[906,-43],[940,-32],[969,-31]],36,3.81)
 walk([[874,-122],[866,-99],[862,-73],[872,-46],[873,-13],[873,13]],29,3.3)
 walk([[-27,-703],[-27,-766],[-24,-789]],29,4.12,10.2)
 walk([[-32,-293],[-32,-250]],12,3.02,10.2)
 walk([[-31,-713],[-20,-730],[8,-738],[36,-738]],19,3.9,10.2)
 walk([[10,-809],[9.5,-755],[10,-701]],26,4.04,10.2)
 walk([[-93,-736],[-42,-739],[16,-735],[91,-730]],22,3.22)
 walk([[-99,-796],[-10,-798],[102,-797]],18,4.32)
 for(let j=-1;j<=1;j++)run(samples(126,t=>V(439+cos(tau*t)*(42+j*1.21),0,-611+sin(tau*t)*(65.1+j*1.21))),0,j?4:7,1.04,{loop:true,mode:'jog'})
 for(let [x,z,y] of [[439,-610,0],[-833,89,0],[105,-69,0],[897,-23,0]]){
  for(let j=0;j<8;j++){
   let a=j*tau/8
   idle(x+cos(a)*r(3,6),z+sin(a)*r(3,6),y,-a-pi*.5,'talk',{scale:r(.63,.811)})
  }
 }

 for(let seat of w.benches){
  if(r()>.486)continue
  const e=seat.m.elements,y=e[13],angle=atan2(e[8],e[10])
  if(y<-.1)continue
  for(let j=0;j<2;j++){
   if(j&&r()<.43)continue
   let d=j===0?.537:-.537
   idle(seat.x+d*e[0]+.066*e[8],seat.z+d*e[2]+.066*e[10],y<.34?0:y,angle,'sit',{seat,scale:r(.88,1.017),h:y<.34?y:0},false)
  }
 }
 for(let o of w.activity)idle(o.x,o.z,o.y,o.angle,o.mode,{h:o.h},false)
 for(let {p,a,depth,roofLift} of w.entries){
  let q=shopFrame(null,p,a).map(roofLift?2.43:0,0,roofLift?-3.6:1.13-depth)
  idle(q.x,q.z,0,-a+(roofLift?-1.19:.31),'serve',{h:.091})
 }
 for(let p of w.stalls)if(r()<.437){
  let {map}=shopFrame(null,V(p.x,0,p.z),p.a),m=map(.7,0,r(1.07,1.77))
  if(w.playClub&&m.x>861.58&&m.x<862&&m.z> -122.14&&m.z< -121.71){
   const {centre,r,h,n,T}=w.playClub
   const angle=Math.atan2(centre.x-m.x,centre.z-m.z)+.201
   idle(m.x,m.z,0,angle,'shop',{principal:13,h:.031,scout:{centre,r,h,n,T,angle:p.a}})
  }else idle(m.x,m.z,0,pi-p.a-.19,'shop')
 }
 for(let [x,z,y=0,n=3,bay,meeting] of [
  [-120,146],[-111,141],[-68,146],[-43,141],[-82,145],[-147,156],[-89,136,6],[-118,152,6],[-41,108],
  [172,136],[183,146],[110,138],[119,128],[216,154],[66,144],[158,132],[125,137],[91,140],
  [101,-88,0,3,null,[103.743,-84.346]],[118,-86,5],[104,-111,-5],[112,-71,-5],[-131,78,-5],[-90,74,-5],
  [-27,86],[-24,137],[33,49],[19,-5],[34,173],[-85,52],[-217,53],[220,-44],[50,93],[36,204],[-23,201],
  [-613,-57],[-569,-64],[-451,-60],[-620,-201],[-479,-153],[-824,78],[-701,71,10.2],
  [-15,-693,10.2],[7,-741,10.2],[25,-787,10.2],[-24,-773,10.2],[-34,-275,10.2],
  [9,-426],[-36,-491],[-75,-678],[50,-570],[-125,-677],[252,-636],[382,-627],[473,-533],
  [628,-86,10.2],[631,39,10.2],[648,-187,10.2],[594,-47],[705,-59],[710,48],[689,-131],[579,-91],
  [839,-131],[861.316,-124.374,0,3,1.014],[893,-121],[935,-124],[852,-64],[875,-69],[881,-83],[873,-18],[935,-38],
  [1005,188],[908,375,6],[581,191],[753,264],[840,291],[226,271],[-12,-31,165]
 ]){
  let phase=r(0,tau),size=n+floor(r(-.77,2.31))
  const first=list.length
  if(bay)size=2
  for(let j=0;j<size;j++){
   let a=(bay??phase)+j*tau/size,t=r(.736,1.016)
   // The pair at the pastry shop stop by a display, clear of the main walking line.
   if(bay)t=j?.804:.83
   const s=style(),height=r(.859,1.021)
   idle(x+t*cos(a),z+t*sin(a),y,-a-pi/2+(bay?(j?-.228:.236):.14),'talk',
    {s,scale:bay?(j?.959:.974):height,open:bay?(j?-.228:.236):.14})
  }
  // Assign a shared clock to the people actually present around this table,
  // including cases where one seat had to stay clear of a doorway.
  const available=list.length-first
  // A table may subsequently be moved with all its occupied seats. Keep
  // membership, eye lines and opening on the same side of the group.
  if(meeting){
   for(const member of list.slice(first)){
    const p=member.p
    p.x+=meeting[0]-x;p.z+=meeting[1]-z
    if(b.valid(p.x,p.z,y)===null)throw Error('Invalid gathering at '+meeting)
   }
  }
  if(x===-111&&z===141&&available===2){
   // On the sunny side of the arcade a visitor cools himself while
   // listening. Use the eye lines of the two performers in this scene.
   Object.assign(list[first],{fan:true,principal:13,eyes:1.692})
   Object.assign(list[first+1],{principal:12,eyes:1.592,scale:.956})
  }
  for(let j=0;j<available;j++){
   const guest=list[first+j]
   // The eyes can be higher or lower than the opposite face. Resolve that
   // after the guests that could stand here have actually been placed.
   const other=list[first+(j+1)%available]
   let h=guest.eyes?guest.scale*guest.eyes-other.scale*other.eyes:(guest.scale-other.scale)*1.583
   if(bay)h=j?.072:-.072
   guest.chat={index:j,count:available,group:phase,offset:guest.open,angle:available===2?Math.atan2(h,guest.p.distanceTo(other.p)):0}
  }
 }
 // Waiting passengers are placed after the street population so that changes below ground
 // do not perturb pedestrian timetables on the surface.
 for(let seat of w.benches){
  if(seat.layer!=='metro'||r()>.66)continue
  const e=seat.m.elements,angle=atan2(e[8],e[10])
  let d=r()<.59?-.82:0
  for(let t of [d,...(r()<.25?[.82]:[])]){
   idle(seat.x+t*e[0]+.049*e[8],seat.z+t*e[2]+.049*e[10],-29,angle,'sit',{scale:r(.901,1.059),h:.001},false)
  }
 }
 for(let visit of w.visits||[])visit({walk,run,idle})
 passengerTimetables(w,idle)
 throughPassengers(w,idle)
 if(w.highRails)skyRiders(w,idle)
 if(w.visitor)concourseLife(w,list)
 return list
}
