import * as T from 'three'
import {V,P,lerp,rng,path,samples,pi,tau,abs,min,max,mix,sin,cos,hypot,floor,round,clamp,smooth,brass,deep,gold,steel,cream,white,teal,wood} from '../../core/geo.js'
import {lift} from '../../world/architecture/architecture.js'
import {slot} from '../../core/carve.js'
import {stationPlans,accessBanks,atAccess,lobbyLevel as H} from './stationMap.js'
import {palette,frame} from '../walking/access.js'
import {display,jp} from '../../ui/signage/displays.js'
import {arrivals} from './continuousRail.js'
const gray=0x949c92,black=0x24383d,linen=0xe2d8b9,bronze=0xb79e6f,honey=0xffdeaf,silver=0xb9c2b8,glow=0x8dffc5
const edge=10.659,ceiling=4.993,half=41.3
const axis=x=>x>0?1:-1
const direction=s=>s>0?'东洲会展':'西埠船坞'
const dest=(k,s)=>k+s>=0&&k+s<6
const line=(k,s)=>({title:dest(k,s)?direction(s)+'方向':'终点站',sub:dest(k,s)?s===1?'To Expo Quay':'To Dry Dock':'Terminus',code:'M1',tone:'rail'})
export function hallBays(p){
 return p.portals.map(port=>{
  const end=port.b.ez,sign=axis(port.offset),d=-port.s,c=abs(port.offset)
  const length=abs(end-72)+6.608
  const inX=c-16.636,outX=c+6.516
  const at=(a=0,v=0,y=0)=>V(p.x+a*sign,H+y,72+d*v)
  const barrier=c-8.386
  return {p,port,d,sign,at,length,inX,outX,barrier,stair:c,end:abs(end-72),k:p.k}
 })
}
function record(w,owner,k,desc){
 const groups=desc.sides.filter(s=>dest(k,s))
 if(!groups.length)return
 const screen=display(owner,desc.w,desc.h,desc.x,desc.y,desc.z,desc.a,768)
 const txt=(s,q)=>q.doors?q.hold<2.161?'即将关门':'正在上客':q.eta<=0?'正在停站':q.eta<2?'即将进站':Math.ceil(q.eta)+' 秒'
 w.access.screens.push({k,update:t=>{
  const arr=groups.map(s=>arrivals(t,s,k))
  const labels=arr.map((q,j)=>txt(groups[j],q))
  screen(labels.join('/'),(g,W,ht)=>{
   const h=ht/groups.length
   g.fillStyle='#122b32';g.fillRect(0,0,W,ht)
   for(let [j,s] of groups.entries()){
    const top=j*h,mid=top+h*.51,ink=arr[j].doors?(arr[j].hold<2.161?'#ffd384':'#9ff0be'):'#ffe4ac'
    g.fillStyle='#35535a';g.fillRect(17,top,W-34,1.4)
    g.fillStyle=desc.tint??'#96d5c5';g.beginPath();g.arc(55,mid,30,0,tau);g.fill()
    g.fillStyle='#162933';g.textAlign='center';g.font='700 38px'+jp
    g.fillText(s>0?'1':'2',55,mid+2)
    g.textAlign='left';g.fillStyle='#f4f1e5';g.font='600 39px'+jp
    g.fillText(direction(s)+'方向',107,top+h*.359,294)
    g.fillStyle='#a2c0bd';g.font='24px'+jp
    g.fillText(s>0?'To Expo Quay':'To Dry Dock',108,top+h*.774,285)
    const stop=w.metro.stops[k+s].name
    g.fillStyle='#b8daca';g.font='24px'+jp;g.fillText('下一站',395,top+h*.334,139)
    g.fillStyle='#ebf2e4';g.font='26px'+jp;g.fillText(stop,395,top+h*.711,153)
    g.textAlign='right';g.fillStyle=ink;g.font='600 39px'+jp
    g.fillText(labels[j],W-26,mid+1,177)
   }
  })
 }})
}
function suspended(w,owner,g,k,x,z,y,a,sides,compact=false){
 const rows=sides.filter(s=>dest(k,s))
 if(!rows.length)return
 const width=compact?3.321:4.052,height=(compact?.472:.565)*rows.length
 const cap=compact?-24.189:H+4.96
 g.box(x,y,z,width+.18,height+.161,.207,black,6,a)
 for(let t of [-1,1]){
  const b=V(x+cos(a)*width*.362*t,y+height*.5,z+sin(a)*width*.362*t)
  g.rod(b,V(b.x,cap,b.z),.022,gray,6,7)
 }
 g.box(x,y-height*.5-.054,z,width,.019,.234,0xeed2a0,27,a)
 w.access.screenQueue.push({owner,k,x:x-.112*sin(a),z:z+.112*cos(a),a,y,w:width,h:height,sides:rows})
}
function walls(w,g,p,wings){
 const {x,k}=p,[accent,trim,alloy,pale]=palette[k]
 const W=half*2,D=edge*2
 g.box(x,H-.288,72,W,.574,D,pale,k===0||k===4?3:23)
 for(let b of p.links)(g.cuts??=[]).push(slot((b.x+b.ex)/2,H-.277,72,b.run+.034,.792,6.016))
 w.rect(H,x,72,W,D+.074)
 for(let s of [-1,1]){
  const wall=(lo,hi)=>{
   if(hi-lo<.1)return
   const X=x+(lo+hi)/2,Z=72+s*edge,d=hi-lo
   g.box(X,H+2.483,Z,d,5.127,.232,pale,13)
   g.box(X,H+.484,Z-s*.125,d,1.03,.116,alloy,6)
   g.box(X,H+1.52,Z-s*.131,d,.086,.138,accent,6)
   g.box(X,H+4.433,Z-s*.149,d,.876,.191,alloy,6)
   g.box(X,H+3.956,Z-s*.226,d,.056,.148,honey,27)
   let count=Math.ceil(d/1.39)
   for(let j=1;j<count;j++)g.box(x+lo+j*d/count,H+2.596,Z-s*.145,.013,2.877,.086,trim,6)
   if(d>5.7)for(let a of (d>36?[-.348,.348]:[0])){
    g.way({title:w.metro.stops[k].name+'站',sub:w.metro.stops[k].en,tone:'rail',station:'0'+(k+1),code:'M1'},X+d*a,H+2.395,Z-s*.274,4.78,.825,s>0?pi:0)
   }
   w.block(H,X,Z,d*.5,.229)
  }
  const holes=wings.filter(f=>f.d===s).map(f=>[f.inX*f.sign,f.outX*f.sign].sort((u,v)=>u-v)).sort((a,b)=>a[0]-b[0])
  let start=-half
  for(let [lo,hi] of holes){wall(start,lo);start=hi}
  wall(start,half)
  g.box(x+s*half,H+2.5,72,.217,5.04,D,accent,6)
  w.block(H,x+s*half,72,.192,edge)
  // A hand-set ceramic frieze faces each direction of travel.
  for(let j=-24;j<=24;j++){
   const z=72+j*.423,f=(j/25+1)*.5
   const h=1.343+.345*sin(f*17+k*.47)+.387*sin(f*21-k*.963)
   g.box(x+s*(half-.134),H+.799+h*.5,z,.107,h,.403,j%3?trim:pale,13)
   g.box(x+s*(half-.169),H+.821+h,z,.142,.061,.402,honey,27)
   g.box(x+s*(half-.111),H+3.946,z,.191,.369,.421,j%3?alloy:pale,6)
  }
  for(let v of [-1,1]){
   g.box(x,H+.001,72+s*(6.92+v*.21),W,.018,.083,accent,6)
   g.box(x,H+.012,72+s*(6.92+v*.08),W,.013,.042,0xc69847,6)
  }
  for(let q of p.links){
   const {p:pos,way}=frame(q)
   if(s===-1){
    way(g,{title:'站台',sub:'Platforms',tone:'rail',icon:'stairs',code:'B3',dir:'up'},0,-.223,2.884,4.374,.716,false,{title:'站厅',sub:'Concourse',tone:'exit',icon:'stairs',code:'B2'})
    for(let t of [-1,1])g.rod(pos(1.714*t,-.181,3.236),pos(1.714*t,-.181,4.871),.029,alloy,6,7)
   }
   const out=p.portals.find(o=>Math.sign(o.offset)===q.s)||p.portals[0]
   const targetX=out.x,targetZ=72-out.s*13.4
   if(q.s===s){
    for(let j of [-1,1]){
     const x0=x+21*s,z0=72+j*6.563,a=pi/2*s
     const outSign={title:out.title,sub:'Street exit',tone:'exit',code:out.key,dir:(targetX-x0)*s>0&&out.s===j?'up':(targetX-x0)*s<0?'up':-out.s*s>0?'right':'left'}
     const faceSign={title:'站台',sub:'Platforms',code:'M1',tone:'rail',dir:'up'}
     g.way(faceSign,x0,H+2.94,z0,3.25,.568,a,outSign)
     for(let i of [-1,1])g.rod(V(x0,H+3.21,z0+i*1.192),V(x0,H+4.802,z0+i*1.192),.022,gray,6,6)
    }
   }
  }
 }
}
function hallRoof(w,g,p,wings){
 const {x,k}=p,[accent,trim,alloy,pale,oak]=palette[k]
 const h=H+ceiling
 g.box(x,h+.186,72,half*2,.381,edge*2,alloy,15)
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const z=72+s*(3.64+i*2.834)
   g.box(x,h-.137,z,2*half,.201,.27,alloy,6)
   g.box(x,h-.232,z,2*half,.036,.167,honey,27)
  }
  for(let j=-13;j<=13;j++){
   const x0=x+j*3.102
   const y=h-.189
   if(k===0||k===5){
    for(let i of [-1,1])g.rod(V(x0,y,72+s*.08),V(x0+i*1.571,y-.52,72+s*edge),.085,k===0?trim:gray,6,6)
    g.box(x0,y-.519,72+s*edge*.5,.163,.22,edge,alloy,6)
   }else if(k===3||k===4){
    g.tube(samples(12,t=>V(x0+.483*sin(t*pi+j*.51),y-.32-.213*sin(j*.603+t*pi*2),72+t*edge*s)),.112,k===3?oak:pale,k===3?4:6,7)
   }else{
    for(let i of [-1,1])g.box(x0+i*.773,y-.14-.158*sin(j*.823),72+s*edge*.5,.368,.29,edge,trim,k===2?4:6)
   }
  }
 }
 for(let b of wings){
  const {inX,outX,end,length,at,stair}=b
  const a=at((inX+outX)*.5,(edge+length)*.5,ceiling+.168),W=outX-inX,D=length-edge
  g.box(a.x,a.y,a.z,W,.366,D,alloy,15)
  for(let d=.62;d<D;d+=.87){
   const v=at((inX+outX)/2,edge+d,ceiling-.262)
   g.box(v.x,v.y,v.z,W,.27,.122,k===3?oak:k===0?trim:gray,k===3?4:6)
  }
  for(let i of [inX+2.4,inX+6.71,inX+9.45,outX-1.637]){
   const v=at(i,(edge+length)/2,ceiling-.432)
   g.box(v.x,v.y,v.z,.179,.078,D,light(k),27)
  }
  let q=at(stair,(edge+end)*.5,ceiling)
  ;(g.cuts??=[]).push(slot(q.x,h,q.z,6.255,2.65,end-edge+.2))
 }
}
const light=k=>k===5?0xe2ffec:k===4?0xcdf5ff:0xffedc9
function entranceHall(w,g,q){
 const {p,k,port,sign:s,d,at,length,inX,outX,barrier:v,stair:a,end}=q
 const [accent,trim,metal,pale,oak]=palette[k]
 const width=outX-inX,span=length-edge,m=(inX+outX)*.5,n=(length+edge)*.5
 const box=(u,z,h,W,D,T,c,t=6)=>{const r=at(u,z,h);g.box(r.x,r.y,r.z,W,T,D,c,t)}
 const stop=(u,z,W,D)=>{const r=at(u,z);w.block(H,r.x,r.z,W/2,D/2)}
 const tag=(u,z,h,data,rev=false,width=3.961,height=.643,other=null)=>{
  let c=at(u,z,h);g.way(data,c.x,c.y,c.z,width,height,(d>0?0:pi)+(rev?pi:0),other)
 }
 const suspend=(u,z,h,wid)=>{
  for(let j of [-1,1])g.rod(at(u+j*wid*.388,z,h),at(u+j*wid*.388,z,4.799),.022,gray,6,7)
 }
 const y=H
 const centre=at(m,n)
 w.rect(y,centre.x,centre.z,width,span+.192)
 box(m,n,-.288,width,span,.571,pale,k===3||k===5?23:3)
 for(let i=0;i<=14;i++)box(inX+width*i/14,n,.001,.013,span,.006,0x9d9c84)
 for(let i=0;i<17;i++)box(m,edge+span*(i+.5)/17,.002,width,.013,.009,0xb1a891)
 for(let A of [inX,outX]){
  const sign=A===inX?1:-1
  box(A,n,2.49,.257,span,5.18,pale,13)
  box(A+.12*sign,n,.39,.15,span,.827,metal,6)
  box(A+.148*sign,n,.837,.161,span,.037,trim,6)
  box(A+.185*sign,n,4.176,.233,span,.209,metal)
  box(A+.189*sign,n,4.047,.235,span,.055,honey,5)
  stop(A,n,.446,span+.09)
  for(let i=0;i<18;i++){
   const z=edge+span*(i+.5)/18
   box(A+.138*sign,z,2.391,.037,span/18-.043,2.9,i%3?0xd3c9b3:0xe4d5c0,23)
   if(A===outX){
    box(A+.176*sign,z,2.448,.123,.077,2.866,oak,4)
    box(A+.151*sign,z,1.8,.114,span/18-.043,.371,accent)
   }
  }
 }
 box(m,length,2.427,width,.273,5.053,metal);stop(m,length,width,.281)
 // Location-specific ceramic wall relief at each turn. The route to and
 // from ticket control is legible before a traveller leaves the moving stair.
 for(let j=0;j<66;j++){
  const u=inX+width*(j+.5)/66,t=(j+.5)/66,h=1.418+.483*sin(19*t+k)+.757*cos(t*11-k)
  box(u,length-.184,1.917,width/66-.017,.121,3.778,j%6===0?trim:pale,k===0?19:13)
  box(u,length-.247,.153+h*.5,width/66-.022,.131,h,j%4===0?trim:accent,6)
  box(u,length-.326,.14+h,.332,.057,.023,honey,5)
  box(u,length-.241,3.975,.256,.155,.281,oak,k===3?4:6)
 }
 const toward=d*s===1?'right':'left'
 tag(a,length-.416,2.689,{code:'M1',title:'进站乘车',sub:'To trains',dir:toward,tone:'rail'},true,4.529,.812)
 tag(v,length-.422,2.765,{code:port.key,title:port.title,sub:'Street exit',dir:toward==='right'?'left':'right',tone:'exit'},true,4.039,.697)
 // Tactile lead-in takes the wide gate at the same lateral datum.
 const lane=v-2.57
 for(let j=-1;j<=1;j++){
  box(lane+.07*j,(length+edge-2.64)*.5,.014,.036,span-1.815,.022,0xcb9d51,6)
  box((lane+a)*.5,length-2.27+j*.07,.014,a-lane,.036,.022,0xcb9d51,6)
 }
 for(let j=0;j<2;j++){
  const z=j?end+1.21:edge+4.331
  for(let t of [-1,1])box(a+t*1.489,z,.011,2.61,.241,.029,0xcba55c,6)
 }
 for(let z of [edge+8.04,end-2.783]){
  for(let u of [inX+2.31,outX-1.586]){
   let r=at(u,z,2.338)
   g.cyl(r.x,r.y,r.z,.422,4.94,pale,13,28,.523)
   g.cyl(r.x,H+.22,r.z,.464,.44,metal,6,26)
   g.ring(r.x,H+1.282,r.z,.463,.037,honey,27,27)
   g.cyl(r.x,H+4.352,r.z,.556,.827,trim,6,24,.978)
   w.block(H,r.x,r.z,.492)
  }
 }
 const count=5,pitch=1.538,start=v-3.845
 const gateZ=edge+.474
 const n0=start,n1=start+count*pitch
 // Aluminium-lined ticket stiles, glass wings with proximity sensors.
 for(let i=0;i<=count;i++){
  let a=start+i*pitch
  box(a,gateZ,.481,.326,1.596,.928,gray)
  box(a,gateZ,.941,.337,1.618,.086,metal)
  box(a,gateZ,.132,.346,1.613,.227,black)
  for(let t of [-1,1]){
   box(a,gateZ+t*.531,.994,.261,.367,.047,black)
   box(a,gateZ+t*.516,1.023,.169,.217,.022,0x233e40,6)
   box(a,gateZ+.822*t,.668,.206,.038,.147,black,6)
   box(a,gateZ+.844*t,.668,.139,.019,.067,glow,5)
   const pt=at(a,gateZ+t*.581,1.038)
   g.ring(pt.x,pt.y,pt.z,.044,.006,0xd2ffee,5,16)
  }
  stop(a,gateZ,.345,1.591)
  if(i<count){
   const u=a+.5*pitch,c=at(u,gateZ)
   w.access.doors.push({x:c.x,z:c.z,k,span:pitch-.331,v:0})
   for(let t of [-1,1]){
    box(u,gateZ+t*1.293,.018,.669,.37,.019,0x428573,13)
    for(let h of [-1,1])g.rod(at(u+h*.138,gateZ+t*1.337,.034),at(u,gateZ+t*1.213,.034),.019,white,6,5)
   }
  }
 }
 for(let [lo,hi] of [[inX,n0],[n1,outX]]){
  box((lo+hi)/2,gateZ,.664,hi-lo,.07,1.238,0x81b6b5,25)
  box((lo+hi)/2,gateZ,1.301,hi-lo,.099,.077,metal)
  box((lo+hi)/2,gateZ,.126,hi-lo,.168,.241,metal)
  for(let u=lo+.68;u<hi-.1;u+=1.152)box(u,gateZ,.747,.056,.071,1.112,gray)
  stop((lo+hi)/2,gateZ,hi-lo,.225)
 }
 tag(v,gateZ,2.896,{code:'M1',tone:'rail',title:'进站',sub:'To platforms',dir:'up'},false,3.621,.657,
  {tone:'exit',code:port.key,title:'出站',sub:'Exit',dir:'up'})
 suspend(v,gateZ,3.116,3.365)
 tag(v,gateZ+12.422,2.896,{tone:'rail',icon:'info',title:'乘车服务',sub:'Tickets & services',dir:d*s>0?'left':'right'},false,3.514,.613,
  {title:port.title,sub:'Street exit',code:port.key,tone:'exit',dir:'up'})
 suspend(v,gateZ+12.422,3.157,3.385)
 const r=at(v,gateZ+6.391,3.302)
 suspended(w,w.access.screenQueue.length,g,k,r.x,r.z,r.y,d===1?0:pi,[1,-1])
 // Street-level names remain visible on both sides of the barrier.
 const desc={title:port.title,sub:'To street',tone:'exit',code:port.key,dir:'up'}
 tag(a,end+.172,2.926,desc,false,3.778,.68)
 suspend(a,end+.172,3.129,3.332)
 // Small concourse facilities are grouped along the unpaid side.
 for(let j=-1;j<=1;j++){
  let X=inX+1.046,Z=edge+10.885+1.328*j
  box(X,Z,1.054,1.219,1.122,2.097,metal)
  box(X+.61,Z,.865,.176,1.058,1.679,gray)
  box(X+.655,Z,1.436,.173,.864,.562,black)
  box(X+.747,Z,1.433,.026,.789,.478,0x8ecec2,27)
  for(let l=-1;l<2;l++)box(X+.768,Z,1.41+l*.071,.018,.573,.018,0x294449,6)
  box(X+.756,Z-.242,.791,.049,.37,.103,black)
  box(X+.744,Z+.261,.631,.132,.234,.281,black)
  box(X+.748,Z,.297,.12,.583,.083,black)
  stop(X,Z,1.539,1.144)
 }
 const signAt=(a,z,h,u,ww,hh)=>{
  const r=at(a,z,h)
  g.way(u,r.x,r.y,r.z,ww,hh,-s*pi*.5)
 }
 signAt(inX+1.706,edge+10.874,2.43,{title:'自动售票',sub:'Tickets',tone:'ink'},3.227,.526)
 const cx=inX+1.284,cz=edge+18.271
 box(cx,cz,.547,2.393,4.628,1.129,accent)
 box(cx,cz,1.093,2.647,4.724,.113,pale,23)
 box(cx,cz,1.914,2.262,4.618,1.523,0x98ccc9,25)
 for(let j of [-1,0,1])box(cx+.976,cz+j*2.197,1.926,.058,.064,1.671,metal,6)
 box(cx,cz,2.799,2.752,4.798,.324,metal)
 box(cx,cz,2.599,2.733,4.81,.052,honey,27)
 box(cx+.62,cz,1.396,.112,.703,.426,black)
 signAt(cx+1.392,cz,2.852,{title:'客服中心',sub:'Service centre',icon:'info',tone:'chalk'},3.029,.482)
 stop(cx,cz,2.612,4.718)
 const align=at(inX+4.261,edge+9.551)
 w.access.rooms.push({x:align.x,z:align.z,k,s,d,v,port,at})
}
function gates(w){
 const wing=w.chunk('metro','验票闸翼',g=>{
  g.box(0,.691,0,.546,.637,.04,0x83c1b6,25)
  g.box(0,.982,0,.563,.036,.057,glow,27)
  g.box(0,.739,0,.544,.061,.056,0xfbf3d3,6)
  for(let j of [-1,1])g.box(j*.267,.694,0,.016,.582,.049,gray,6)
 },{noShadow:true})
 const all=w.access.doors
 const m=new T.InstancedMesh(wing.geometry,w.material('main'),all.length*2)
 w.root.remove(wing);w.chunks.splice(w.chunks.indexOf(wing),1)
 w.add(m,'metro','进出站 · 感应闸翼',{passage:3,station:-1,noShadow:true})
 m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const mat=new T.Matrix4()
 function update(d,i){
  const a=smooth(d.v)*1.483
  for(let t of [-1,1]){
   mat.makeRotationY(t*a)
   mat.setPosition(d.x+t*(.58-.283*cos(a)),H,d.z+.291*sin(a))
   m.setMatrixAt(i*2+(t===1?1:0),mat)
  }
 }
 all.forEach(update);m.computeBoundingSphere();m.boundingSphere.radius+=.6
 w.access.operate=(p,dt)=>{
  let changed=false
  for(let i=0;i<all.length;i++){
   const d=all[i]
   const near=abs(p.y-H)<.5&&abs(p.x-d.x)<1.057&&abs(p.z-d.z)<3.83||
    abs(p.x-d.x)<68&&abs(p.z-d.z)<69&&w.access.travellers?.some(o=>o.stationTrip===d.k&&o.here&&abs(o.here.y-H)<.26&&abs(o.here.x-d.x)<.72&&abs(o.here.z-d.z)<1.754)
   const v=clamp(d.v+(near?dt/.34:-dt/.686))
   if(v!==d.v){d.v=v;update(d,i);changed=true}
  }
  if(changed)m.instanceMatrix.needsUpdate=true
 }
}
function platformGuides(w,g,p,wings){
 const {x,k}=p
 for(let s of [-1,1]){
  const out=p.portals.find(q=>Math.sign(q.offset)===s)||p.portals[0]
  const c=V(x+s*10.775,-25.951,72)
  const dir=s>0?pi/2:-pi/2
  g.way({title:'站厅 · 出口',sub:'Concourse & Exit',icon:'stairs',tone:'exit',dir:'up'},c.x,c.y,c.z,4.156,.732,dir,
   {title:'地铁站台',sub:'Platforms',tone:'rail',code:'M1'})
  for(let v of [-1,1])g.rod(P(c,0,.371,v*1.522),P(c,0,1.896,v*1.522),.026,gray,6,7)
  for(let t of [-1,1]){
   let A=x+s*27.619,Z=72+t*4.724
   suspended(w,0,g,k,A,Z,-26.004,dir,[t],true)
   const y=V(x+s*8.882,-26.152,72+t*3.429)
   const label=line(k,t)
   g.way({...label,dir:s*t===1?'right':'left'},y.x,y.y,y.z,3.327,.529,dir+pi,
    {code:out.key,title:'出站',sub:'Exit',icon:'stairs',tone:'exit',dir:s*t===1?'right':'left'})
   for(let k of [-1,1])g.rod(P(y,0,.259,1.17*k),P(y,0,2.032,1.17*k),.021,gray,6,5)
  }
 }
}
export function stationHalls(w){
 const access=w.access
 access.rooms=[];access.screenQueue=[]
 for(let p of stationPlans){
  const wings=hallBays(p)
  const {x,k}=p,station=w.metro.stops[k]
  const l=w.lifts.find(o=>o.x===x&&o.z===72)
  l.levels.splice(l.levels.indexOf(-29),0,H)
  const add=(title,fn,h=3,opts={})=>{
   const snap=access.screenQueue.length
   const m=w.chunk('metro',station.name+'站 · '+title,fn,{station:k,passage:h,dist:127,...opts})
   for(let i=snap;i<access.screenQueue.length;i++)record(w,m,k,access.screenQueue[i])
  }
  add('站厅公共区',g=>{
   walls(w,g,p,wings)
   lift(g,x,72,H,'M1',station.name,station.en)
   w.block(H,x,72,5.83)
  })
  add('非付费区与服务台',g=>{for(let q of wings)entranceHall(w,g,q)})
  add('站厅顶棚',g=>hallRoof(w,g,p,wings),3,{cover:true})
  add('到站与换乘',g=>platformGuides(w,g,p,wings),4)
 }
 gates(w)
 access.view=(pos,t,section)=>{
  const h=pos.y,x=pos.x,z=pos.z
  if(section){access.near=-1;return}
  const row=h<9.1&&abs(z-72)<(h< -6?51.84:57)?stationPlans.find(p=>abs(x-p.x)<(h< -6?43.871:59)):null
  access.near=row?.k??-1
  if(!row)return
  for(let {b,update} of access.motion){
   if(b.k!==row.k||h>b.y+7||h<b.end-.44)continue
   update(t)
  }
  if(h< -8)for(let screen of access.screens)if(screen.k===row.k)screen.update(w.metro.platformTime)
 }
}
