import {roleOf,roadPalette,roadOrder,legend} from '../../transport/roads/roadKey.js'
import {roadNames,locate,ringOffset,laneWidth,roadAxes,destinationOrder} from '../../transport/roads/interchange.js'
import {mallFloor} from '../../world/layout/mallPlan.js'
import {supportForTrip} from './footTrip.js'
import {garageView} from './garageDiagram.js'
import {stationContext,drawStation} from './stationChart.js'
import {ports,legs,berthFor} from '../../transport/ferries/bayline.js'
import {addressBook} from './lookup.js'
import {nodes,wells,pools,levels,service,mLinks,mNodes,glazedLinks,carNodes,pavilions} from '../../world/layout/plan.js'
import {areas,places,sector} from '../../world/layout/destinations.js'
import {axisM,islands} from '../../world/layout/delta.js'
import {commerce} from '../../world/layout/sites.js'
import {pi,tau,abs,max,min,round,clamp,cos,sin,hypot} from '../../core/geo.js'
const $=id=>document.getElementById(id)
const xy=p=>[p.x,p.z],num=i=>String(i+1).padStart(2,'0')
// A map opened while driving, riding or viewing a cutaway should show the
// same network as the visitor is using, including on the small corner map.
export function mapLevel(b){
 const {x,y}=b.p
 if(b.motor||b.ride?.type==='road'||b.onSpan?.()||[-12,-16.5,-20,-21].includes(y))return 4
 if(b.voyage||b.ride?.ferry||b.ride?.type==='ferry')return 5
 if(b.coach||b.highCar||y===32||y===-29||y===-18.4||b.ride&&['metro','sky','express'].includes(b.ride.type))return 3
 return y<-.12&&!(x< -417&&y>-.8)?2:y>4?1:0
}
const field=['#e2e7ca','#cee1bf','#dee0c3','#d6e3c6']
let cached
function paths(w){
 if(cached)return cached
 let collection=[]
 const group=(day,night,thick,which,fn)=>{
  let p=new Path2D()
  fn(p);collection.push([day,night,thick,which,p])
 }
 function trace(p,vs,close=false){
  if(!vs?.length)return
  const move=(q,i)=>i?p.lineTo(q.x??q[0],q.z??q[1]):p.moveTo(q.x??q[0],q.z??q[1])
  vs.forEach(move);if(close)p.closePath()
 }
 function dot(p,x,z,r){p.moveTo(x+r,z);p.arc(x,z,r,0,tau)}
 function edges(p,Id){
  for(let [a,b] of Id){
   let curve=w.passages.find(p=>p.a===a&&p.b===b)
   trace(p,[nodes[a],...(curve?.curve||[]),nodes[b]])
  }
 }
 const all='012345',land='01'
 const main=p=>p.roundRect(-330,-330,660,660,70)
 group('#7da49c','#19494b',4.3,all,p=>{main(p);for(let o of islands)trace(p,o.pts,true)})
 group('#dce6c6','#3f705e',0,all,p=>main(p))
 islands.forEach((o,i)=>group(field[i],'#3c6d5e',0,all,p=>trace(p,o.pts,true)))
 group('#a9caae','#557e61',0,land,p=>{
  p.roundRect(-264,-284,57,113,18);p.roundRect(-213,-306,196,35,16)
  p.roundRect(37,273,181,38,18);p.roundRect(7,-295,283,37,18)
  p.roundRect(-14,-686,40,173,15)
  p.moveTo(500,-611);p.ellipse(439,-611,61,79,0,0,tau)
 })
 group('#aad2d1','#175b62',0,land,p=>{
  for(let [x,b,z,d] of pools)p.roundRect(x,z,b-x,d-z,4)
  for(let outline of w.pools)trace(p,outline,true)
 })
 group('#b6c296','#738962',0,land,p=>{
  for(let r of w.paths)if(r.nursery){
   const [x,z,b,d]=r.nursery;p.rect(x-b/2,z-d/2,b,d)
  }
 })
 group('#80a676','#3e6c4c',1.41,land,p=>{
  for(let r of w.paths)if(r.nursery){
   const [x,z,b,d]=r.nursery
   for(let i=3;i<d;i+=5.84)trace(p,[[x-b/2,z-d/2+i],[x+b/2,z-d/2+i]])
  }
 })
 group('#e7e7ca','#77a18c',0,land,p=>{
  for(let [x,z,b] of w.paths.filter(r=>r.pavilion).map(r=>r.pavilion)){
   p.moveTo(x+b,z);p.ellipse(x,z,b,b*.886,0,0,tau)
  }
  for(let x of [488,509,530,551])p.roundRect(x-9,211,18,40,5)
  p.roundRect(900,369.5,21,13,3)
 })
 group('#acb28d','#52856b',0,land,p=>{
  for(let i=0;i<w.trees.length;i+=2){let t=w.trees[i];if(!Number.isFinite(t.r))continue;dot(p,t.x,t.z,min(5.2,t.r*3.18))}
 })
 for(let [lim,small,thick] of [[11,0,5.6],[30,11,11.6]]){
  group('#fff9e6','#8cb592',thick,land,p=>{
   for(let r of w.paths)if(!r.yard&&!r.nursery&&!r.pavilion&&r.width<=lim&&r.width>small)trace(p,r.pts)
  })
 }
 if(w.worksGround){
  group('#eadac2','#607472',0,land,p=>{for(let s of w.worksGround)trace(p,s.poly,true)})
  group('#839956','#347043',0,land,p=>{for(let poly of w.worksBeds||[])trace(p,poly,true)})
  group('#fff9e6','#8cb592',0,land,p=>{
   for(let path of w.heritageLanes){
    let left=[],right=[]
    path.pts.forEach(([x,z],i,L)=>{
     const a=L[max(0,i-1)],b=L[min(i+1,L.length-1)],k=path.widths[i]/(2*Math.hypot(b[0]-a[0],b[1]-a[1])||1)
     const nx=(a[1]-b[1])*k,nz=(b[0]-a[0])*k
     left.push([x+nx,z+nz]);right.push([x-nx,z-nz])
    })
    trace(p,left.concat(right.reverse()),true)
   }
  })
 }
 for(let [color,dark,width,tab] of [['#b7ac92','#76948a',7.4,'01'],['#eee5d0','#bdd4be',5.2,'01'],['#94aba2','#769b91',4,'4']])
  group(color,dark,width,tab,p=>{if(w.surfaceLines)for(let v of w.surfaceLines)trace(p,v);else for(let l of w.streets?.segments||[])trace(p,l.samples(0,l.portal?l.lip:l.length,3))})
 group('#fdf8ec','#bad9ba',8.9,'012',p=>{for(let a of w.crossingCurves)trace(p,a)})
 for(let i=0;i<3;i++){
  group(['#ecdfc3','#e0cdae','#c2b797'][i],['#5f9275','#6d9982','#8dac91'][i],0,land,p=>{
   for(let d of w.districts)if((d.H>56?2:d.H>24?1:0)===i)trace(p,d.poly,true)
   for(let d of commerce)if((d.height>24?1:0)===i)trace(p,d.pts,true)
  })
 }
 group('#b49e80','#2e5c4c',1.18,land,p=>{
  for(let a of w.districts)trace(p,a.poly,true)
  for(let a of commerce)trace(p,a.pts,true)
  for(let [x,z] of pavilions)dot(p,x,z,6.1)
 })
 group('#f3e5c6','#86a886',0,land,p=>{
  for(let n of nodes)dot(p,n.x,n.z,n.r)
  dot(p,0,222,33);dot(p,-16,-36,16);dot(p,16,-36,16)
  p.roundRect(-121,-813,242,116,31)
  p.roundRect(527,-244,94,183,21);p.roundRect(659,-224,94,163,22)
 })
 group('#708c75','#bad7b5',1.42,land,p=>{
  for(let n of nodes)dot(p,n.x,n.z,n.r)
  dot(p,0,222,33);dot(p,-16,-36,16);dot(p,16,-36,16)
  p.roundRect(-121,-813,242,116,31);p.roundRect(527,-244,94,183,21);p.roundRect(659,-224,94,163,22)
 })
 group('#bae2d0','#91bb9e',0,'1',p=>{
  p.rect(-670,63,45,17);p.roundRect(-41,-791,98,271,12);p.roundRect(619,-217,38,172,4)
 })
 group('#257967','#ffd689',6.4,'1',p=>{
  trace(p,[[-126.5,-72],[-126.5,-40]]);trace(p,[[-126.5,4],[-126.5,72]])
  trace(p,[[216,34],[216,56]])
  for(let [a,b] of glazedLinks)trace(p,[nodes[a],nodes[b]])
  for(let a of w.footpaths)trace(p,a)
  trace(p,[[638,72],[638,-224]]);trace(p,[[-731,72],[-606,72]])
  trace(p,[[6,-530],[6,-778],[-31,-744]])
  for(let z of [135.6,152.5])trace(p,[[-147,z],[-76,z]])
  for(let x of [-126.8,-100])trace(p,[[x,135.7],[x,152.5]])
 })
 group('#df9e53','#ebbd64',10.42,'2',p=>{edges(p,mLinks);trace(p,[[110,-72],[110,-97]])})
 group('#ffefc1','#836634',3.14,'2',p=>{edges(p,mLinks);trace(p,[[110,-72],[110,-97]])})
 group('#bf7641','#f8ca77',0,'02',p=>{
  for(let [x,z] of wells)p.roundRect(x-24,z-21,48,42,3)
  p.roundRect(94,-118,34,36,3)
 })
 group('#f5edcb','#af975c',0,'2',p=>{
  for(let i of mNodes)dot(p,nodes[i].x,nodes[i].z,19.3)
  for(let [x,z] of wells)p.rect(x-19,z-12,38,24)
  p.rect(105,-103,12,12)
 })
 const precincts=p=>{p.roundRect(-194,-43.5,100,53.5,6.7);p.roundRect(210,-3,40,43,3.2)}
 group('#dfb987','#b88a51',0,'012',precincts)
 group('#997450','#f2cd90',1.37,'012',precincts)
 group('#ecdfc7','#9ecfc2',0,'02',p=>p.roundRect(-169.3,10,36.62,29.16,1.1))
 group('#f0edcf','#497b70',0,'012',p=>{
  p.roundRect(-160.2,-31.4,32.4,13.8,6.84)
  p.roundRect(224,9.6,10.55,17.8,5.07)
 })
 group('#b57542','#f3c284',0,'02',p=>p.roundRect(-164.39,15.54,26.78,21.14,5.616))
 group('#8eae87','#bcd192',0,'0',p=>{p.roundRect(190.58,-43.5,16.84,39,4);p.roundRect(212.58,-43.5,16.84,35.22,4)})
 group('#dda964','#cda167',0,'02',p=>trace(p,[[231.32,-31.65],[234.52,-35.61],[243.758,-35.61],[245.913,-31.68],[245.913,-23.8],[244.255,-21.38],[235.92,-21.38],[231.32,-24.7]],true))
 const legsM=p=>{
  trace(p,[[-190.41,71],[-190.41,1],[-114.12,1],[-114.12,-71]])
  trace(p,[[-114.12,1],[-114.12,71]])
  trace(p,[[-190.41,21.36],[-151,21.36],[-114.12,23.69]])
  trace(p,[[-151,35],[-151,1]])
  trace(p,[[216,69],[216,29],[241.8,29],[241.8,9.2]])
  trace(p,[[216,-72],[231.91,-63.12],[231.91,-48.4],[234.3,-41.75],[236.59,-29.5],[234.4,-10.32],[234.4,4.158],[228.822,10.55],[228.822,29]])
 }
 group('#bb8241','#ffdc8f',6.24,'2',legsM)
 group('#feefc1','#866538',2.23,'2',legsM)
 group('#bfa283','#d2b18c',2.41,'2',p=>{
  trace(p,[[-108.42,-43.5],[-108.42,-56.57],[-97,-56.57]])
  trace(p,[[-116.54,35.86],[-116.54,56.57],[-97,56.57]])
  trace(p,[[246.48,23],[246.48,56.57],[242,56.57]])
 })
 group('#bbbea3','#67896a',0,'4',p=>{
  for(let i of carNodes){let {x,z}=nodes[i];p.rect(x-26,z-26,52,52)}
 })
 for(const role of roadOrder){
  const {day,dark,width}=roadPalette[role]
  group(day,dark,width,'4',p=>{
   for(const e of roadAxes(w))if(e.axis&&e.role===role)trace(p,e.curve)
   for(const e of w.network?.edges||[]){
    if(roleOf(e)!==role||e.layer==='slope')continue
    if(w.network.wide&&(e.portal||role==='arterial'&&e.layer==='tunnel'))continue
    if(e.kind==='选道'&&(role!=='link'||e.portal)||e.lane===laneWidth)continue
    trace(p,e.curve)
   }
  })
 }
 group('#287568','#f9df9e',0,'4',p=>{for(let s of w.network?.stops||[])dot(p,s.x,s.z,6.5)})
 group('#4b976b','#eab060',4.5,'13',p=>p.roundRect(-255,-129,510,258,53))
 group('#25637e','#8ad7da',6.86,'23',p=>trace(p,[[-733,72],[700,72]]))
 group('#327e6a','#f3bb7b',7,'13',p=>trace(p,[[-39,-747],[-39,-270]]))
 group('#dbece2','#bed8ba',7.52,'5',p=>{for(let line of legs)trace(p,line.pts)})
 group('#276a7a','#327791',3.71,'5',p=>{
  for(let line of legs)trace(p,line.pts)
  for(let {x,z,edge,span} of ports){
   trace(p,[[x,edge-7],[x,z]])
   trace(p,[[x-span*.5,z],[x+span*.5,z]])
  }
 })
 group('#fffbeb','#f9df9e',0,'5',p=>{for(let {x,z} of ports)dot(p,x,z,9.66)})
 group('#fffbeb','#f9df9e',0,'3',p=>{
  for(let x of axisM)dot(p,x,72,10)
  for(let z of [-746,-270])dot(p,-39,z,9.5)
  for(let s of [-1,1])p.roundRect(72*s-18,-s*129-6.6,36,13.2,4.5)
 })
 group('#327568','#9fc695',0,'012',p=>{
  for(let l of w.lifts)if(Number.isFinite(l.x))dot(p,l.x,l.z,4.87)
 })
 cached=collection
 return collection
}
// Small chainage arrows are kept in screen space, so direction remains
// visible on the central island without turning the city-wide plan into ink.
function travelArrows(w,c,k){
 if(k<.55)return
 c.save();c.lineWidth=1.34/k;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#173f46'
 for(const e of roadAxes(w)){
  c.strokeStyle=roleOf(e)==='link'?'#28423c':'#fffbed'
  const line=e.curve
  let at=0,next=36
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i]
   at+=hypot(b.x-a.x,b.z-a.z)
   if(at<next)continue
   next+=Math.max(48,57/k)
   c.save();c.translate(b.x,b.z);c.rotate(Math.atan2(b.z-a.z,b.x-a.x));c.scale(1/k,1/k)
   c.beginPath();c.moveTo(-2.77,-2.81);c.lineTo(.92,0);c.lineTo(-2.77,2.81)
   c.lineWidth=1.57;c.stroke();c.restore()
  }
 }
 c.restore()
}
function render(w,c,view,W,H,tab,little){
 const {x,z,k}=view
 c.fillStyle=little?'#1b4b50':'#b2d4d2'
 c.fillRect(0,0,W,H)
 c.save();c.translate(W/2,H/2);c.scale(k,k);c.translate(-x,-z)
 c.lineCap='round';c.lineJoin='round'
 for(let [day,dark,width,on,p] of paths(w)){
  if(!on.includes(tab))continue
  if(width){
   const name=tab===4&&roadOrder.find(r=>roadPalette[r].day===day)
   let floorWidth=little?1.75:.65
   if(name)floorWidth=name==='ring'?3.76:name==='arterial'?2.58:1.42
   const widthM=max(floorWidth/k,width)
   if(name==='ring'){
    c.strokeStyle=little?'#163e43':'#fffce8'
    c.lineWidth=widthM+.96/k;c.stroke(p)
   }
   c.strokeStyle=little?dark:day;c.lineWidth=widthM;c.stroke(p)
  }else{c.fillStyle=little?dark:day;c.fill(p)}
 }
 if(tab===4&&!little&&w.network?.underEdges)travelArrows(w,c,k)
 c.restore()
}
// The same surveyed plan is printed on the street directories. The top edge is straight ahead.
export function localPlan(w,c,q,a,scale){
 c.save();c.beginPath();c.rect(-61,-61,122,122);c.clip()
 c.rotate(-a);c.translate(-90,-90);render(w,c,{x:q.x,z:q.z,k:scale},180,180,0,false);c.restore()
}
function guideLine(c,walker,k){
 const route=walker.footLine
 if(!route?.length||walker.motor)return
 const {x,z}=walker.p
 c.save();c.lineJoin='round';c.lineCap='round'
 c.beginPath();c.moveTo(0,0)
 for(let q of route)c.lineTo((q.x-x)*k,(q.z-z)*k)
 c.lineWidth=10;c.strokeStyle='#112f32';c.stroke()
 c.lineWidth=5.5;c.strokeStyle='#ffdb77';c.stroke()
 const p=route[route.length-1]
 c.beginPath();c.arc((p.x-x)*k,(p.z-z)*k,7,0,pi*2);c.strokeStyle='#f6f0c3';c.fillStyle='#9d4524';c.lineWidth=3;c.fill();c.stroke()
 c.restore()
}
export function minimap(walker){
 const c=$('minimap').getContext('2d'),{x,z,y}=walker.p
 const ctx=stationContext(walker)
 if(ctx){
  drawStation(c,walker.world,ctx.p,ctx.level,ctx.gate,walker,true)
  c.save();c.translate(150,150);guideLine(c,walker,4.95);c.restore()
  return
 }
 if(garageView(c,walker))return
 let m=mapLevel(walker)
 let k=walker.footLine&&!walker.motor?2.62:walker.motor?1.671:walker.voyage||walker.mode==='ride'?.557:y>78?.365:y<-6?1.073:1.28
 render(walker.world,c,{x,z,k},300,300,m,true)
 c.save()
 c.translate(150,150)
 guideLine(c,walker,k)
 const j=walker.voyage
 const ride=j?{ferry:true,leg:j.k,s:j.n.s,idx:j.k+(j.n.s>0?0:1),dist:j.n.d}:walker.ride
 if(ride?.ferry){
  let route=legs[ride.leg],pier=ports[ride.idx+ride.s]
  c.beginPath()
  for(let d=ride.dist;d>=0&&d<=route.L;d+=ride.s*1.842){
   let p=route.at(d);c.lineTo((p.x-x)*k,(p.z-z)*k)
  }
  c.lineCap='round';c.strokeStyle='#154645';c.lineWidth=8;c.stroke();c.strokeStyle='#fff59e';c.lineWidth=4;c.stroke()
  c.beginPath();c.arc((berthFor(pier.id,ride.leg)-x)*k,(pier.z-z)*k,7,0,tau);c.fillStyle='#ffb254';c.fill()
 }
 if(ride?.drive){
  c.beginPath()
  for(let t=ride.elapsed;t<=ride.duration;t+=.23){
   let p=ride.at(t);c.lineTo((p.x-x)*k,(p.z-z)*k)
  }
  c.lineCap='round';c.strokeStyle='#154645';c.lineWidth=10;c.stroke();c.strokeStyle='#fff59e';c.lineWidth=6;c.stroke()
  c.beginPath();c.arc((ride.target.x-x)*k,(ride.target.z-z)*k,9,0,tau)
  c.fillStyle='#ffb254';c.fill();c.strokeStyle='#fff6d9';c.lineWidth=3;c.stroke()
 }
 if(walker.motor?.goal&&walker.motor.path){
  const u=walker.motor
  c.beginPath();c.moveTo(0,0)
  let start=u.near.s
  for(let e of u.path){
   let d=e===u.edge?start:0
   for(;d<=e.len;d+=1.38){
    const q=u.g.at(e,d)
    c.lineTo((q.x-x)*k,(q.z-z)*k)
   }
   if(Math.hypot(e.b.p.x-x,e.b.p.z-z)*k>320)break
  }
  c.lineCap='round';c.strokeStyle='#104c4c';c.lineWidth=10;c.stroke();c.strokeStyle='#ffd865';c.lineWidth=5;c.stroke()
  const q=u.arrival
  if(q)c.beginPath(),c.arc((q.x-x)*k,(q.z-z)*k,10,0,tau),c.fillStyle='#ff9549',c.fill()
 }
 c.rotate(walker.motor?pi*.5+walker.motor.a:-walker.yaw)
 c.beginPath();c.moveTo(0,0);c.arc(0,0,86,-2.24,-.901);c.fillStyle='#ffedb354';c.fill()
 c.beginPath();c.moveTo(0,-21);c.lineTo(16,17);c.lineTo(0,10);c.lineTo(-16,17);c.closePath()
 c.strokeStyle='#153d38';c.lineWidth=4;c.stroke();c.fillStyle='#ffdc81';c.fill()
 c.restore()
}

const clampArea=n=>areas.find(v=>v[0]===n)||areas[0]
export function drawMap(walker,onWarp,onTrip){
 const directoryIndex=addressBook(walker)
 const networks=[...document.querySelectorAll('[data-network]')]
 const roadOrderIndex=new Map([...(walker.world.network?.destinations||[])].sort(destinationOrder).map((s,i)=>[s.code,i]))
 const content=[...places,...directoryIndex.additional.filter(p=>p.ev||p.badge==='S · 02')]
 const labelFor=p=>/^(M1|N2|F1|S) · (\d\d)$/.test(p.badge||'')?p.badge.replace(' · ','·'):p.address||p.tab===4&&p.badge?p.badge:num(p.i)
 const routeOrder=p=>['M1','S','N2','F1'].indexOf(p.badge?.split(' · ')[0])*10+Number(p.badge?.slice(-2))
 const available=(t,a)=>content.some(p=>p.tab===t&&(!a||p.area===a))
 let tab=0,area=0,selection=places[0],group=[],W=0,H=0,street=null
 const view={x:0,z:0,k:1}
 const panel=$('mapPanel'),canvas=$('paper'),svg=$('plan'),search=$('searchCity'),list=$('list')
 const px=(x,z)=>[(x-view.x)*view.k+W/2,(z-view.z)*view.k+H/2]
 function refit(n=area){
  if(!W)return
  const [,name,x,z,w,d]=clampArea(n)
  Object.assign(view,{x,z,k:min((W-35)/w,(H-39)/d)})
  if(tab===3&&!n)Object.assign(view,{x:0,z:-304,k:min((W-61)/1615,(H-67)/994)})
  if(tab===5&&!n)Object.assign(view,{x:0,z:318,k:min((W-70)/1865,(H-79)/537)})
  if(tab===4&&!n)Object.assign(view,{x:0,z:-136,k:min((W-48)/2130,(H-55)/1496)})
  if(tab===4&&n===1)Object.assign(view,{x:0,z:0,k:min((W-44)/820,(H-49)/575)})
  if(tab===2&&n===1)Object.assign(view,{x:0,z:0,k:min((W-58)/556,(H-51)/582)})
 }
 function resize(){
  if(panel.hidden||$('dialog').hidden)return
  const r=svg.getBoundingClientRect()
  W=Math.round(r.width);H=Math.round(r.height)
  if(!W||!H)return
  const k=min(devicePixelRatio||1,2)
  canvas.width=W*k;canvas.height=H*k
  svg.setAttribute('viewBox','0 0 '+W+' '+H)
  refit()
  paint()
 }
 function readout(){
  const p=selection,h=p.y
  $('walkTo').hidden=!onTrip||p.tag==='AIR'||!supportForTrip(walker)
  $('tag').textContent=[...(p.badge&&(!p.address||p.node||p.ev&&p.y<0)?[p.badge]:[]),areas[p.area||1][1],h===6&&p.x>700?'鸥亭':p.tag==='AIR'?'自由飞行':mallFloor(p)||levels.find(l=>l.y===h)?.title||'花园地面',(h>0?'+':'')+h+' m'].join('　/　')
  if(p.moment)$('tag').textContent=areas[p.area][1]+'　/　'+['晴昼','霞光','夜幕'][p.light]+'　/　镜头 '+num(p.shot-1)
  $('selection').textContent=p.name
  $('desc').textContent=matchMedia('(pointer:coarse)').matches?p.desc.replaceAll('按 E ','点击提示').replaceAll('按 R ','点击提示').replaceAll('按 F','点击落地'):p.desc
  for(let b of list.querySelectorAll('[data-i]')){
   let on=+b.dataset.i===p.i
   b.classList.toggle('active',on)
   b.setAttribute('aria-pressed',String(on))
  }
 }
 function select(p,scroll=false,locate=true){
  selection=p
  if(locate){
   const [x,z]=px(p.x,p.z)
   if(x<20||x>W-20||z<20||z>H-20){view.x=p.x;view.z=p.z}
  }
  readout();paint()
  let current=list.querySelector('.active')
  if(scroll&&current){
   const box=current.getBoundingClientRect(),frame=list.getBoundingClientRect()
   if(box.top<frame.top||box.bottom>frame.bottom)list.scrollTop+=box.top-frame.top-(list.clientHeight-box.height)*.35
  }
 }
 function entries(){
  const needle=search.value.trim().toLowerCase()
  group=needle?directoryIndex.find(needle):street?street.ids.map(i=>places[i]):content.filter(p=>p.tab===tab&&(!area||p.area===area))
  if(tab===4&&!needle&&!street)group.sort((a,b)=>(roadOrderIndex.get(a.ev)??1e4)-(roadOrderIndex.get(b.ev)??1e4))
  if(tab===3&&!needle&&!street)group.sort((a,b)=>routeOrder(a)-routeOrder(b))
  list.innerHTML=group.length?group.map((p,i)=>'<button data-i="'+p.i+'"><b>'+labelFor(p)+'</b><span>'+p.name+'</span></button>').join(''):'<div class="empty">没有相符的地点</div>'
  list.scrollTop=0
  for(let b of list.querySelectorAll('button'))b.onclick=()=>{
   let p=directoryIndex.all[+b.dataset.i]
   if(needle&&p.address){focusAddress(p);return}
   if(needle){
    search.value=''
    choose(p.tab,p.area,p)
   }else select(p)
  }
  $('warp').disabled=$('walkTo').disabled=!group.length
 }
 function focusAddress(p){
  setLayer(p.tab,p.area)
  view.x=p.x;view.z=p.z
  view.k=clamp(min(W,H)/165,.76,2.67)
  select(p,true)
 }
 function setLayer(t,a){
  area=a;tab=t
  $('networks').hidden=t<3
  for(const b of [...document.querySelectorAll('[data-tab]'),...networks]){
   const active=b.dataset.network?+b.dataset.network===t:+b.dataset.tab===Math.min(3,t)
   b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))
  }
  for(let b of document.querySelectorAll('[data-area]')){
   b.classList.toggle('active',+b.dataset.area===a)
   b.disabled=t>=3&&!available(t,+b.dataset.area)
  }
  $('key').classList.remove('routeLegend')
  if(t===4)legend($('key'))
  else $('key').textContent=['街道　·　商业与公园','连廊　·　环线　·　观景台','采光庭院　·　地下步行网络','M1 潮汐线　·　S 海环线　·　N2 星弦快线','','F1 湾线　·　三座客运码头'][t]
 }
 function choose(t,a,p){
  search.value='';street=null
  if(!available(t,a))a=t===2?1:0
  setLayer(t,a)
  entries()
  resize()
  if(group.length)select(p&&group.includes(p)?p:group[0],true,false)
 }
 function show(t=0){
  fingers.clear();skip=false;gesture=null;drag=null
  const home=document.body.classList.contains('cover')
  const {x,z,y}=walker.p
  const local=home||document.body.classList.contains('section')?0:sector(x,z)
  resize()
  let selected=home?places[0]:content.filter(p=>p.tab===t&&(!local||p.area===local)).sort((a,b)=>hypot(x-a.x,z-a.z,(y-a.y)*2.1)-hypot(x-b.x,z-b.z,(y-b.y)*2.1))[0]
  choose(t,local,selected)
 }
 function paint(){
  if(!W||panel.hidden||$('dialog').hidden)return
  let ctx=canvas.getContext('2d')
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  render(walker.world,ctx,view,W,H,tab,false)
  let body='',R=W>470?12.5:10.75
  const add=s=>body+=s
  const dot=(x,z,r,c,stroke='#fffbe7',w=1.6)=>add('<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>')
  const label=(x,z,s,c,size=12,stroked=false)=>add('<text x="'+x+'" y="'+z+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'" font-weight="600" '+(stroked?'stroke="#fff9e8" stroke-width="2.6" paint-order="stroke"':'')+'>'+s+'</text>')
  const inside=(x,z,m)=>x>m&&z>m&&x<W-m&&z<H-m
  const used=[[W-21,28,18],[W-29,H-67,48],[50,H-18,27]]
  if(!area&&view.k<.48){
   for(let [i,name,x,z] of [[1,'中央岛',48,-335],[2,'西埠',-765,-292],[3,'北岸',159,-799],[4,'东洲',699,-343],[5,'芦湾',672,415]]){
    let [u,v]=px(x,z)
    if(!inside(u,v,13))continue
    add('<g data-district="'+i+'">')
    label(u,v,name,'#194a44',12,true);add('</g>')
    used.push([u,v-5,18])
   }
  }
  if((view.k>.448||tab===2)&&area!==2&&area!==3&&area!==4&&area!==5){
   const heights=[0,18,-5,null,null,null]
   for(let n of nodes){
    let [x,z]=px(n.x,n.z),h=heights[tab]
    if(!inside(x,z,9)||!service(n).includes(h))continue
    add('<g data-node="'+n.id+'"><title>'+n.name+'</title>')
    dot(x,z,view.k>.68?9.5:5,selection.node===n.code?'#dd793b':'#fcfaed','#477a63',1.61)
    if(view.k>.68)label(x,z+3.62,n.code,'#185448',9.8)
    if(view.k>1.053){
     label(x,z+23,n.name,'#1f5446',12,true)
     const pad=6*(n.name.length-1)
     for(let j=-pad;j<=pad;j+=12)used.push([x+j,z+18,7.6])
    }
    add('</g>');used.push([x,z,9])
   }
  }
  // Resolve overlapping stops in screen units. Lead lines stay attached to survey coordinates.
  // One dot per facility, including when several parking levels and the
  // pickup bay have different entries in the side list.
  const compactRoad=tab===4&&view.k<.389&&!search.value
  const reserved=new Set(),queue=[...group.filter(q=>q!==selection)]
  if(tab===4&&!search.value)queue.sort((a,b)=>Number(!!b.ev)-Number(!!a.ev))
  const garage=p=>p.ev||(p.i===12?'C2':p.i===29||p.i===30?'B3':null)
  const station=p=>/^(M1|N2|F1|S) · (\d\d)$/.exec(p.badge||'')
  const colorOf=id=>({M1:'#25637e',S:'#934c29',N2:'#207559',F1:'#276a7a'}[id]||'#164f45')
  let pins=[]
  for(let p of [selection,...queue]){
   const i=group.indexOf(p)
   if(i===-1)continue
   if(tab===4){
    const bay=garage(p)
    const key=compactRoad&&/^[ABCD]\d$/.test(bay)?bay[0]:bay
    if(key&&reserved.has(key))continue
    if(key)reserved.add(key)
   }
   // City-wide searches may return places on several levels. When a
   // detail is open only pins on this plan belong on the enlarged map.
   if(search.value&&(tab>=3||view.k>.612)&&p!==selection&&p.tab!==tab)continue
   const [x,z]=px(p.x,p.z)
   if(x<-R||x>W+R||z<-R||z>H+R)continue
   if(compactRoad&&p!==selection&&p.ev?.length===3){
    add('<g data-point="'+p.i+'" role="button" aria-label="'+p.name+'"><title>'+p.name+'</title>')
    dot(x,z,5,'#286357','#f5f5e9',1.55)
    add('</g>');used.push([x,z,5]);continue
   }
   let fit=false,X=x,Z=z
   for(let n=0;n<117&&!fit;n++){
    let d=n?17*Math.sqrt(.246*n)+8:0
    let a=n*2.39996
    X=x+d*cos(a);Z=z+d*sin(a)
    fit=inside(X,Z,R+4)&&!used.some(([u,v,r])=>(u-X)**2+(v-Z)**2<(R+r+2.7)**2)
   }
   if(!fit&&p!==selection)continue
   if(!fit){X=clamp(x,R,W-R);Z=clamp(z,R,H-R)}
   used.push([X,Z,R])
   if(hypot(X-x,Z-z)>R){
    add('<path d="M'+x+' '+z+'L'+X+' '+Z+'" stroke="#806b43" stroke-width="1.2"/>')
    dot(x,z,2.65,'#8b6a2e','white',.8)
   }
   pins.push([p,i,X,Z])
  }
  for(let [p,i,x,z] of pins.reverse()){
   let on=selection===p
   add('<g data-point="'+p.i+'" role="button" aria-label="'+p.name+'"><title>'+p.name+'</title>')
   if(on)dot(x,z,R+5,'#de7e275e','none',0)
   const service=station(p),code=tab===4?garage(p):null
   const garageName=code&&/^[ABCD]\d$/.test(code)?nodes.find(n=>n.code===code)?.name:''
   const caption=garageName?code[0]+'区':code||service?.[2]||labelFor(p)
   const color=colorOf(service?.[1])
   dot(x,z,R,on?'#bd581f':color)
   label(x,z+4,caption,'#ffffff',caption.length>2?9.7:11.4)
   // Names are staggered at the closely spaced city stops. When there
   // isn't room (especially on a phone), the station number stays visible.
   if(service||garageName&&(view.k>.41||on)){
    const place=garageName||p.name
    const r=place?.length*5.65
    for(const dy of [26,-20,42,-36,-54,60,77,-71,-88,94]){
     const Y=z+dy
     if(!r||x-r<6||x+r>W-6||Y<13||Y>H-5||used.some(([u,v,b])=>abs(u-x)<r+b&&abs(v-Y+4)<b+7))continue
     if(abs(dy)>31)add('<path d="M'+x+' '+(z+Math.sign(dy)*R)+' L'+x+' '+(Y-4-Math.sign(dy)*7)+'" stroke="'+color+'" stroke-opacity=".56"/>')
     label(x,Y,place,color,11.35,true)
     for(let q=-r+5;q<=r;q+=9)used.push([x+q,Y-4,6])
     break
    }
   }
   add('</g>')
  }
  // Leader lines land on the same surveyed carriageways as the drive.
  // The inset centre of the loop stays clear of garage and station labels.
  if(tab===4&&view.k>.108){
   const sign=(name,role,pos,offsets,caption='')=>{
    const [x,z]=px(pos.x,pos.z),color=roadPalette[role].day
    if(!inside(x,z,6))return
    const b=name.length*6.43+8+(caption?12:0)
    for(const [dx,dy] of offsets){
     const X=x+dx,Y=z+dy
     if(X<b+4||Y<14||X>W-b-4||Y>H-12||used.some(([q,t,r])=>abs(q-X)<r+b&&abs(t-Y)<r+10))continue
     add('<g class="mapRoad" data-role="'+role+'" pointer-events="none">')
     add('<path d="M'+x+' '+z+'L'+X+' '+Y+'" stroke="'+color+'" stroke-width="1.45"/>')
     dot(x,z,2.22,color,'#fffdf3',1)
     add('<rect x="'+(X-b)+'" y="'+(Y-10)+'" width="'+(2*b)+'" height="20" rx="5" stroke="'+color+'" stroke-width="1.1" fill="'+(role==='ring'?color:'#fffdf2')+'"/>')
     label(X,Y+4,name+(caption?'  '+caption:''),role==='ring'?'#fffcf2':color,12)
     add('</g>')
     for(let u=-b+5;u<=b;u+=8)used.push([X+u,Y,9])
     return
    }
   }
   for(const l of walker.world.streets.spans)sign(l.name,'arterial',l.at(l.length*.51),[[0,-21],[0,23],[-38,-34],[41,32],[0,-50],[39,-48]])
   if(view.k>.405)sign('内环','ring',locate(0,0,ringOffset),[[0,25],[0,40],[0,-31],[40,28],[-40,28]])
   for(let i=0;view.k>.405&&i<4;i++){
    const across=!(i%2),s=i<2?1:-1
    const q=locate(i,across?-274:-223,laneWidth*.5)
    const name=roadNames[i],exit=walker.world.streets.portals.find(p=>p.k===i&&!p.into)
    const offsets=across?[[0,-21*s],[0,22*s],[18,-36*s],[-20,30*s]]:[[51*s,0],[56*s,-21],[56*s,21],[-54*s,0]]
    sign(name,'arterial',q,offsets,view.k>.59?exit?.id:'')
   }
  }
  if(tab===4&&view.k>.206){
   for(const port of walker.world.streets.portals){
    const {x,z}=port.at(port.lip,0,0),[u,v]=px(x,z)
    const key=port.id+(port.into?' 入':' 出')
    if(!inside(u,v,6))continue
    for(const [dx,dy] of [[0,0],[0,-22],[0,22],[32,0],[-32,0],[26,-29],[-26,29],[-26,-29],[26,29],[0,-40],[0,40]]){
     const X=u+dx,Y=v+dy
     if(X<20||X>W-20||Y<12||Y>H-12||used.some(([x,z,r])=>abs(x-X)<18+r&&abs(z-Y)<10+r))continue
     used.push([X,Y,17])
     const color=port.into?'#216c66':'#915020'
     add('<g pointer-events="none"><title>'+port.id+' · '+port.name+'</title>')
     if(dx||dy)add('<path d="M'+u+' '+v+' L'+X+' '+Y+'" stroke="'+color+'" fill="none"/>')
     add('<rect x="'+(X-17)+'" y="'+(Y-8.5)+'" width="34" height="17" rx="4" stroke="#f9fbf4" fill="'+color+'"/>')
     label(X,Y+3.52,key,'#fff',10.75)
     add('</g>');break
    }
   }
  }
  if(document.body.classList.contains('walking')){
   const [x,z]=px(walker.p.x,walker.p.z)
   if(inside(x,z,0)&&!pins.some(([,,a,b])=>hypot(x-a,z-b)<R+6))add('<path d="M0 -11L8 8L0 4L-8 8Z" transform="translate('+x+' '+z+') rotate('+(-walker.yaw*180/pi)+')" fill="#0874b8" stroke="#fff" stroke-width="1.8" pointer-events="none"/>')
  }
  svg.innerHTML=body
  let d=[5,10,20,50,100,200,500,1000].find(d=>d*view.k>=41)||1000
  $('scale').style.width=d*view.k+'px';$('scale').textContent=d+' m'
 }
 function item(target){
  let hit=target.closest('g')
  if(!hit)return
  const data=hit.dataset
  if(data.point){
   const p=directoryIndex.all[+data.point]
   if(p.address)return focusAddress(p)
   if(search.value&&p.tab!==tab)setLayer(p.tab,p.area)
   return select(p,true)
  }
  if(data.district)return choose(tab,+data.district)
  if(!data.node)return
  const n=nodes[+data.node],y=[0,18,-5][tab]
  let levels=(walker.world.lifts.find(l=>l.id===n.code)?.levels||service(n)).join(' / ')
  const pos=walker.free(n.x+7.79,n.z+.76,y,12)
  if(pos)select({x:pos.x,z:pos.z,y,tx:n.x,ty:y+(tab===0?5:2),tz:n.z,area:1,tag:n.code,node:n.code,name:n.name,desc:n.use+'。'+(service(n).length===1?'此处仅有地面层。':'电梯可达标高 '+levels+' 米。')})
 }
 function zoom(s,u=W/2,v=H/2){
  let k=clamp(view.k*s,min(W/2290,H/1670),5.67)
  view.x+=(u-W/2)*(1/view.k-1/k)
  view.z+=(v-H/2)*(1/view.k-1/k)
  view.x=clamp(view.x,-1150,1150);view.z=clamp(view.z,-992,612)
  view.k=k;paint()
 }
 let drag=null,skip=false,gesture=null
 const fingers=new Map()
 const touchPair=()=>{
  let [p,q]=[...fingers.values()]
  if(!p||!q)return null
  let {left,top}=svg.getBoundingClientRect()
  return {x:(p.x+q.x)*.5-left,z:(p.y+q.y)*.5-top,d:max(1,hypot(q.x-p.x,q.y-p.y))}
 }
 svg.onpointerdown=e=>{
  if(e.pointerType==='touch')fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(fingers.size>=2){
   gesture=touchPair()
   for(let id of fingers.keys())if(!svg.hasPointerCapture(id))svg.setPointerCapture(id)
   drag=null;skip=true;return
  }
  drag={x:e.clientX,y:e.clientY,vx:view.x,vz:view.z,id:e.pointerId}
  skip=false
 }
 svg.onpointermove=e=>{
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(gesture&&fingers.size>=2){
   let q=touchPair()
   view.x-=(q.x-gesture.x)/view.k
   view.z-=(q.z-gesture.z)/view.k
   zoom(q.d/gesture.d,q.x,q.z)
   gesture=q
   return
  }
  if(!drag||drag.id!==e.pointerId)return
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!skip&&hypot(dx,dy)<5)return
  if(!skip)svg.setPointerCapture(e.pointerId)
  skip=true;view.x=clamp(drag.vx-dx/view.k,-1150,1150);view.z=clamp(drag.vz-dy/view.k,-992,612)
  paint()
 }
 svg.onpointerleave=e=>{if(!skip&&e.pointerType!=='touch')drag=null}
 svg.onpointerup=svg.onpointercancel=e=>{
  fingers.delete(e.pointerId)
  gesture=touchPair()
  drag=null
  if(fingers.size===1){
   let [[id,point]]=[...fingers]
   drag={...point,vx:view.x,vz:view.z,id}
  }
 }
 svg.onclick=e=>{if(!skip)item(e.target);skip=false}
 svg.addEventListener('wheel',e=>{
  e.preventDefault()
  let r=svg.getBoundingClientRect()
  zoom(Math.exp(-.00148*e.deltaY),e.clientX-r.left,e.clientY-r.top)
 },{passive:false})
 $('zoomIn').onclick=()=>zoom(1.46);$('zoomOut').onclick=()=>zoom(.684)
 $('zoomFit').onclick=()=>{refit();paint()}
 search.oninput=()=>{
  if(!search.value.trim()){choose(tab,area);return}
  street=null
  entries()
  const top=group[0]
  setLayer(top?.tab??tab,group.every(p=>p.area===top.area)?top?.area||0:0)
  refit()
  if(group.length){
   if(group.length===1&&group[0].address)focusAddress(group[0])
   else select(group[0],false,false)
  }else{
   $('selection').textContent='没有相符的地点'
   $('tag').textContent='全城搜索'
   $('desc').textContent='试试编号「07」、楼号「C3」或「洗手间」。'
   paint()
  }
 }
 search.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229){e.stopPropagation();return}
  if(e.key==='Escape'){search.value='';choose(tab,area);search.blur();e.stopPropagation()}
  if(e.key==='Enter'&&group.length){let p=group[0];if(p.address)focusAddress(p);else choose(p.tab,p.area,p);search.blur();e.preventDefault()}
  e.stopPropagation()
 }
 $('districts').innerHTML=areas.map(([id,name])=>'<button data-area="'+id+'">'+name+'</button>').join('')
 for(let el of document.querySelectorAll('[data-tab]'))el.onclick=()=>{
  const t=+el.dataset.tab
  choose(t===3&&tab>=3?tab:t,t===3?0:area)
 }
 for(const el of networks)el.onclick=()=>choose(+el.dataset.network,+el.dataset.network===4?1:0)
 for(let el of document.querySelectorAll('[data-area]'))el.onclick=()=>{
  let n=+el.dataset.area,t=available(tab,n)?tab:0
  choose(t,n)
 }
 $('storyMap').onclick=()=>{
  search.value='街角人物'
  search.oninput()
 }
 $('warp').onclick=()=>onWarp(selection)
 $('walkTo').onclick=()=>onTrip?.(selection)
 function directory(d){
  show(0)
  street=d
  entries()
  const span=Math.max(58,...group.map(p=>hypot(p.x-d.x,p.z-d.z)))*2.49
  Object.assign(view,{x:d.x,z:d.z,k:Math.min((W-38)/span,(H-38)/span)})
  $('key').textContent=d.name+'　·　周边地点'
  select(group[0],false,false)
 }
 return {show,resize,directory}
}
export {render as streetPlan}