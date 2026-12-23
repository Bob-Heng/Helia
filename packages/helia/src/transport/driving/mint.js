// 澄屿 · 岛行 03   A compact, centre-seat shared EV. Two sliding doors let
// the driver enter directly from either protected footway or parking aisle.
import * as T from 'three'
import {V,P,S,Batch,pi,tau,abs,sin,cos,min,max,mix,clamp,smooth,samples} from '../../core/geo.js'
import {wheel} from './ev.js'
import {parkingHint} from './carCarrier.js'
import {display,jp} from '../../ui/signage/displays.js'
import {roadDescription,gear,kmh} from './steering.js'
const green=0x348b7e,tea=0xbfdac6,sage=0x8fbaac,milk=0xf6ecd8
const ink=0x122729,moss=0x224145,metal=0x8ba4a5,brass=0xe9b664,honey=0xca8955,black=0x141f22,glow=0xefdb98
const L=1.835,F=1.316,R=-1.46,W=.87,H=1.638,track=.753,axle=1.144,tire=.327
const centre=.04,front=.584,rear=-.513
const arc=(n,f)=>samples(n,t=>f(t))
const spline=(points,f)=>new T.CatmullRomCurve3(points).getPoints(f)
const rib=(g,p,r,c,k=0,n=7)=>g.tube(p,r,c,k,n)
const shellWidth=x=>W+.011*cos(2.55*x)-.169*((max(abs(x)-1.307,0)/.528)**2)
const base=x=>.913-.068*sin(x*1.07)-.048*smooth(clamp((abs(x)-1.335)/.5))
function arch(x){
 const a=abs(abs(x)-axle)
 return a>.4?.213:a>.375?mix(.346,.213,(a-.375)/.025):.346+Math.sqrt(max(0,.375**2-a*a))
}
function skin(x,s,v){
 const f=mix(arch(x),base(x),v)
 const t=(f-.213)/(base(x)-.213)
 return V(x,f,s*(shellWidth(x)+.017*sin(t*pi*1.36)-.03*cos(t*3.99*pi)))
}
function line(x,v,s){
 const a=skin(x,s,1)
 return V(x,mix(a.y,H-.068,v)+.02*sin(v*pi),mix(a.z,s*.722,v)+s*.024*sin(v*pi))
}
function rail(x,t){return V(x,H-.067*t*t+.027*sin(pi*(x+1.087)/1.781),t*.723)}
function flank(g,s,a,b,door=false){
 let xs=arc(18,t=>mix(a,b,t))
 if(!door){
  for(let u of [-1,1]){
   if(axle*u<a||axle*u>b)continue
   xs=xs.filter(x=>abs(x-axle*u)>.3999)
   xs.push(axle*u-.4,...arc(29,t=>u*axle-.375*cos(pi*t)),axle*u+.4)
  }
  xs.sort((u,v)=>u-v)
 }
 g.grid(xs.length-1,12,(t,f,i)=>skin(xs[i],s,f),green,6)
 for(let [v,k,r,c] of [[1,6,.017,ink],[.966,6,.0075,brass],[0,6,.024,moss]]){
  rib(g,xs.map(x=>skin(x,s,v)),r,c,k,5)
 }
 for(let x of [a,b])rib(g,arc(12,u=>skin(x,s,u)),.0046,ink,0,5)
 if(door){
  const seam=skin(-.324,s,.853)
  g.box(seam.x,seam.y,seam.z+s*.008,.219,.048,.027,ink,6)
  g.box(seam.x,seam.y+.002,seam.z+s*.023,.182,.028,.016,metal,6)
  g.box(.003,.568,s*.794,1.076,.63,.096,moss)
  g.box(.002,.84,s*.79,1.077,.075,.102,ink)
  g.box(.002,.816,s*.742,1.048,.016,.013,honey,4)
  g.box(.002,.794,s*.742,1.048,.008,.013,glow,5)
  g.box(-.014,.594,s*.738,.652,.088,.172,0x3a5756)
  for(let j=-6;j<=6;j++)g.box(j*.039,.446,s*.743,.006,.126,.008,0x172b2d)
  g.rod(V(.173,.64,s*.74),V(.297,.742,s*.748),.023,metal,6,11)
  for(let n of [0,1])g.box(.093+n*.084,.642,s*.7,.066,.012,.044,black,6)
  g.ball(.07,.489,s*.922,.151,.151,.008,tea,6,30,10)
  for(let i=0;i<3;i++){
   const z=s*(.936+i*.001),x=.07
   const curve=arc(21,t=>V(x+.108*(2*t-1),.438+.041*i+.028*sin(t*tau),z))
   rib(g,curve,.009,green,6)
  }
  g.box(0,.274,s*.919,1.04,.032,.018,milk,6)
 }
}
function windowSide(g,pane,s,a,b,lo,hi){
 const at=(t,v)=>line(mix(mix(a,b,t),mix(lo,hi,t),v),v,s)
 pane.grid(9,7,at,0x90b9b8,25)
 for(let t of [0,1]){
  const r=t===0&&a===R?.047:.021
  rib(g,arc(12,v=>at(t,v)),r,ink,6)
  rib(g,arc(12,v=>P(at(t,v),0,0,s*r)),r*.61,green,6)
 }
 rib(g,arc(12,t=>at(t,1)),.03,tea,6)
}
function lamps(g,brake,s){
 const end=s*L,tone=s>0?0xf1ffec:0xfd4430
 const arcEnd=(t,v)=>{
  const p=skin(end,1,v)
  return V(end+s*(1-t*t)*sin(pi*v)*.057,p.y+.054*(1-t*t)*v,t*p.z)
 }
 g.grid(24,9,(u,v)=>arcEnd(2*u-1,v),green,6)
 const band=(a,b,v,w,c,k,out=.012,batch=g)=>rib(batch,arc(25,t=>P(arcEnd(mix(a,b,t),v),s*out,0,0)),w,c,k)
 band(-.953,.953,.305,.078,ink,6)
 band(-.808,.808,.253,.015,sage,6,.079)
 band(-.946,.946,.77,.069,black,6)
 band(-.913,.913,.799,.008,tone,5,.081)
 for(let sign of [-1,1]){
  for(let j=0;j<3;j++){
   const d=.572+j*.123
   band(d*sign,(d+.098)*sign,.738,.024,tone,5,.073)
  }
  const p=arcEnd(sign*.84,.743)
  g.ball(p.x+s*.071,p.y,p.z,.016,.046,.064,tone,5,11,6)
 }
 const mid=arcEnd(0,.48)
 g.box(mid.x+s*.047,mid.y,0,.023,.138,.453,s<0?0x136452:milk,6)
 if(s<0){
  band(-.923,.923,.784,.026,0xff3f25,5,.088,brake)
  band(-.317,.317,.838,.012,0xff7457,5,.059,brake)
 }
}
function fittings(g,turn,reverse){
 for(let s of [-1,1]){
  const eye=V(.728,.994,s*.978)
  g.ball(.696,eye.y,eye.z,.054,.058,.101,ink,6,19,8)
  g.ball(.675,eye.y,eye.z,.037,.047,.085,0x597581,6,19,8)
  for(let face of [-1,1]){
   const pos=V(face*(L+.014),face<0?.415:.386,s*.484)
   g.box(pos.x,pos.y,pos.z,.044,.095,.192,black,6)
   for(let n=-3;n<=3;n++)g.box(pos.x+face*.026,pos.y,n*.024+pos.z,.013,.072,.006,metal,6)
   const lamp=V(face*(L+.063),face<0?.709:.636,s*.688)
   g.ball(lamp.x,lamp.y,lamp.z,.025,.042,.057,0xdb882c,6,17,7)
   turn[s].ball(lamp.x,lamp.y,lamp.z,.032,.048,.061,0xffc133,5,17,7)
  }
  const cable=(h,z)=>V(-1.848,h,s*z)
  g.rod(cable(.563,.482),cable(.563,.632),.018,metal,6,8)
  reverse.rod(cable(.563,.482),cable(.563,.632),.026,milk,5,8)
  for(let j of [-1,1]){
   const z=j*.848
   for(let n=0;n<4;n++){
    const x=s*1.159+.061*(n-2)
    g.rod(V(x,.756,z),V(x+.024*s,.804,z),.0047,black)
   }
  }
 }
 // Bent wipers, glass frit band, curtain slots and two small washer jets.
 for(let s of [-1,1]){
  const x=1.31,z=s*.371
  let a=V(x,.903,z+.163),b=V(x-.038,.919,z+.015)
  g.rod(a,b,.0063,ink,6,8)
  g.rod(P(b,.006,.006,-.255),P(b,-.007,.011,.202),.0071,black,6)
  g.ball(x+.039,.898,z+.158,.021,.011,.022,ink,6,10,6)
 }
 for(let i=-14;i<=14;i++){
  let z=i*.044,r=z/.774
  const p=V(1.037-.213*r*r,.994+.022*r*r,z)
  g.rod(p,P(p,.068,-.026,0),.0068,0x546665,6,7)
 }
}
function exterior(g,pane,brake){
 g.box(0,.241,0,3.47,.131,1.34,black)
 g.box(0,.321,0,2.744,.059,1.526,ink)
 for(let s of [-1,1]){
  flank(g,s,-L,rear-.008);flank(g,s,front+.008,L)
  windowSide(g,pane,s,R,rear-.006,-1.087,rear-.006)
  windowSide(g,pane,s,front+.006,F,front+.006,.694)
  for(let k of [-1,1]){
   const section=arc(29,t=>V(k*axle-.375*cos(pi*t),.344+.375*sin(pi*t),s*(shellWidth(k*axle-.375*cos(pi*t))+.021)))
   rib(g,section,.038,ink,6,7)
   rib(g,section.map(p=>P(p,0,.013,.024*s)),.019,sage,6)
   g.grid(section.length-1,1,(t,u,i)=>P(section[i],0,0,-u*.345*s),black)
  }
  g.box(.041,.217,s*.823,1.462,.083,.117,black,6)
  g.box(.041,.269,s*.794,1.1,.03,.08,brass,6)
  const mirror=V(.728,.993,s*.972)
  g.rod(line(.719,.093,s),mirror,.023,black,6,8)
  g.ball(mirror.x,mirror.y,mirror.z,.087,.062,.105,tea,6,17,8)
  g.ball(mirror.x-.061,mirror.y,mirror.z,.032,.046,.084,0x425864,6,14,7)
  for(let f of [.153,.231,.309])g.rod(V(-1.38+f,.991,s*.821),V(-1.284+f,1.403,s*.777),.011,metal,6)
  // Curved glass and a gasket at the base and head of each screen.
  const x=s===1?F:R,x2=s===1?.694:-1.087
  const window=(t,v)=>{
   const p=line(mix(x,x2,v),v,1)
   return V(p.x+s*.052*sin(v*pi)*(1-t*t),p.y+mix(.049,.067,v)*(1-t*t),p.z*t)
  }
  pane.grid(18,12,(u,v)=>window(u*2-1,v),0xb4cfcb,14)
  for(let v of [0,1])rib(g,arc(27,t=>window(t*2-1,v)),.021,ink,6)
  g.grid(10,23,(u,v)=>{
   const l=mix(x,L*s,u),k=2*v-1
   return V(l,base(l)+(.049+sin(pi*u)*.019)*(1-k*k),skin(l,1,1).z*k)
  },green,6)
  lamps(g,brake,s)
 }
 g.grid(26,18,(u,v)=>rail(mix(-1.087,.694,u),2*v-1),tea,6)
 for(let j=0;j<8;j++){
  let x=-.995+.192*j
  g.grid(2,14,(u,v)=>P(rail(x+.177*u,1.748*v-.874),0,.017,0),0x2e5364,7)
 }
 for(let s of [-1,1])rib(g,arc(27,t=>P(rail(mix(-.984,.517,t),s*.895),0,.028,0)),.012,metal,6)
}
function cabin(g){
 // A planted-fibre dash, two hand rests and six rows of stitched piping.
 for(let s of [-1,1]){
  g.box(0,.386,s*.628,2.136,.178,.156,moss)
  g.box(-.19,.488,s*.593,1.538,.029,.16,honey,4)
  for(let u of [-1,1]){
   g.box(.918*u,.604,s*.73,.634,.472,.136,moss)
   for(let k=0;k<5;k++)g.box(.891*u,.762-.024*k,s*.653,.287,.012,.021,ink)
  }
 }
 function seat(x,z,h,w,c){
  const p=(a,y,b)=>V(x+a,y,z+b*w)
  const back=(t,v)=>p(-.173-v*.139+.072*t*t,.511+v*h+.024*t*t,.265*t)
  const cushion=(t,v)=>p(mix(-.282,.289,v),.58+.025*sin(pi*v)+.042*t*t,.254*t)
  g.ball(x,.489,z,.343,.124,.258*w,moss,0,21,10)
  g.grid(18,11,(t,v)=>back(2*t-1,v),c)
  g.grid(16,13,(t,v)=>cushion(2*t-1,v),c)
  for(let s of [-1,1]){
   rib(g,arc(19,v=>back(s,v)),.028,ink)
   rib(g,arc(16,v=>cushion(s,v)),.023,c)
   const p0=back(.45*s,.936)
   g.rod(p0,P(p0,-.034,.176,0),.012,metal,6,7)
  }
  for(let s=-3;s<=3;s++){
   rib(g,arc(15,v=>P(back(s*.207,v*.73+.12),.003,0,0)),.0027,brass)
  }
  g.ball(x-.344,.614+h,z,.089,.112,.169*w,c,0,20,10)
 }
 seat(-.027,0,.651,1,moss)
 for(let s of [-1,1])seat(-.963,s*.345,.569,1.201,0x947158)
 const dash=(t,x,y)=>V(x-.213*t*t,y+.022*t*t,t*.774)
 const seam=(x,y,c,r=.01,k=0)=>rib(g,arc(43,t=>dash(t*2-1,x,y)),r,c,k)
 for(let [x,y,x1,y1,c,k] of [[.764,.382,.786,.746,moss,0],[.786,.746,.914,.812,honey,4],[.914,.81,.931,1.028,ink,6],[.931,1.028,1.281,.891,black,0],[1.28,.891,1.38,.798,ink,0]]){
  g.grid(36,1,(t,u)=>dash(t*2-1,mix(x,x1,u),mix(y,y1,u)),c,k)
 }
 seam(.787,.749,metal,.008,6);seam(.804,.761,glow,.004,5);seam(.925,1.027,black,.013)
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   let y=.84+.029*j
   rib(g,arc(7,t=>dash(s*(.805+t*.151),.901,y)),.006,metal,6,7)
  }
  const p=dash(s*.784,.831,.722)
  g.ball(p.x,p.y,p.z,.037,.036,.036,black,6,15,7)
  g.rod(P(p,-.031,0,0),P(p,-.043,0,0),.024,metal,6,16)
 }
 g.rod(V(.561,.869,0),V(.904,.592,0),.077,ink,6,13,.113)
 for(let s of [-1,1]){
  g.rod(V(.609,.854,0),V(.641,.902,.176*s),.011,black,0,9)
  g.rod(V(.641,.902,s*.176),V(.652,.909,s*.233),.018,moss,0,11)
  g.box(.672,.398,s*.108,.079,.052,s>0?.072:.099,metal,6)
 }
 // Retracted shade rail and a shallow recessed roof console.
 g.box(.383,1.574,0,.507,.047,.353,moss)
 g.box(.234,1.552,0,.13,.028,.221,milk,5)
 for(let s of [-1,1])g.box(.451,1.554,s*.469,.238,.024,.428,0x839287)
 g.box(-1.378,.757,0,.131,.391,1.377,ink)
}
function steering(g){
 // Rotation is applied at the bearing rather than at the windscreen.
 const point=t=>V(0,.173*cos(t),.184*sin(t))
 const path=arc(76,u=>point(tau*u))
 g.tube(path,f=>.0187+.0032*sin(2*tau*f)**2,0x132224,0,12,true)
 for(let s of [-1,1]){
  rib(g,arc(24,u=>P(point(s*(.984+u*1.193)),-.014,0,0)),.004,honey,4)
  g.rod(V(0,0,.038*s),V(0,.011,.184*s),.037,moss,0,12,.021)
  g.box(-.03,.007,.122*s,.019,.049,.072,black,6)
  for(let j=0;j<3;j++)g.box(-.039,.008,(.099+j*.022)*s,.006,.013,.011,metal,6)
  g.rod(V(.001,-.027,.031*s),V(.001,-.157,.078*s),.018,metal,6,8,.009)
 }
 g.ball(0,-.009,0,.049,.072,.087,moss,0,22,12)
 g.rod(V(-.046,0,0),V(-.052,0,0),.029,brass,6,25)
 for(let k=-1;k<=1;k++)rib(g,arc(11,t=>V(-.054,.008*k+.004*sin(t*tau),.041*(t-.5))),.0018,ink,6,6)
 rib(g,arc(7,t=>point((t-.5)*.094)),.0194,brass,6)
}
function cluster(w,o){
 const screen=display(o,1.195,.213,.761,.938,0,pi*.5,1024)
 return u=>{
  const speed=u?kmh(u):0,gearTag=u?gear(u):'P'
  const label=u?u.alert||parkingHint(u)||roadDescription(u):'请从两侧上车'
  const met=u?.goal?(u.distance>=950?(u.distance/1000).toFixed(1)+' km':Math.ceil(u.distance)+' m'):''
  screen([speed,gearTag,label,met,u?.assist,u?.goal?.code].join('|'),(g,W,H)=>{
   g.fillStyle='#0d2327';g.fillRect(0,0,W,H)
   g.fillStyle='#204344';g.fillRect(0,0,W,6)
   g.textAlign='center'
   g.fillStyle='#98cac0';g.font='500 31px Arial'
   g.font='500 22px Arial'
   g.fillText('H E L I A     /     03',W*.48,82)
   if(u?.goal){
    g.strokeStyle='#658d80';g.lineWidth=4;g.lineCap='round'
    g.beginPath();g.moveTo(341,151);g.lineTo(386,151);g.stroke()
   }
   g.font='600 116px Arial';g.fillStyle='#f3f3dc';g.fillText(speed,107,84)
   g.font='32px Arial';g.fillStyle='#b5d9cb';g.fillText('km/h',107,151)
   g.fillStyle='#e6bc7a';g.font='bold 60px Arial';g.fillText(gearTag,232,92)
   g.fillStyle='#264a49';g.fillRect(296,33,3,121)
   g.fillStyle=u?.alert?'#ffd08a':'#d5ecdc'
   g.font='600 40px'+jp;g.fillText(label,W*.5,39,581)
   g.font='500 34px'+jp;g.fillStyle='#a9d8cd'
   g.fillText(u?.goal?u.goal.name+'   '+met:'岛行  ·  共享电动汽车',819,126,354)
   g.font='bold 36px'+jp;g.fillStyle=u?.assist?'#ffe7a9':'#cde8da'
   g.fillText(!u?'驻车':u.carriage?'泊车辅助':u.assist?'转向辅助':'自由转向',891,65,195)
   g.fillStyle='#88ceac';g.fillRect(18,H-8,Math.floor((W-34)*speed/68),4)
  })
 }
}
export function islandCar(w){
 const metalwork=new Batch(w),pane=new Batch(w),brake=new Batch(w)
 const turn={1:new Batch(w),'-1':new Batch(w)},white=new Batch(w)
 exterior(metalwork,pane,brake);cabin(metalwork);fittings(metalwork,turn,white)
 const vehicle=w.add(new T.Mesh(metalwork.geo(),w.material('main')),'park','岛行 03 · 共享电动汽车',
  {selfDrive:true,dynamic:true,noShadow:true,dist:133,street:true})
 vehicle.rotation.order='YXZ'
 function add(b,parent=vehicle,mat='main'){
  let m=new T.Mesh(b.geo(),w.material(mat))
  parent.add(m)
  return m
 }
 const glass=add(pane,vehicle,'pane'),lights=add(brake)
 const indicators=[add(turn[-1]),add(turn[1])],reverse=add(white)
 for(let s of [-1,1]){
  const r=display(vehicle,.427,.116,s*(L+.099),s<0?.581:.522,0,-pi*.5*s,288)
  r('EV 03',(g,W,H)=>{
   g.fillStyle=s>0?'#eee9d7':'#367f6c';g.fillRect(0,0,W,H)
   g.fillStyle=s>0?'#112b26':'#faf3df';g.textAlign='center'
   g.font='bold 48px'+jp;g.fillText('澄 · H 0003',W*.5,H*.485,W-21)
  })
 }
 const rims=[],doors=[]
 for(let s of [-1,1]){
  const g=new Batch(w),gl=new Batch(w)
  flank(g,s,rear,front,true);windowSide(g,gl,s,rear,front,rear,front)
  const door=add(g);add(gl,door,'pane');doors.push({s,door})
  for(let d of [-1,1]){
   const g=new Batch(w)
   wheel(g,0,0,tire,s,2)
   const rim=add(g)
   rim.geometry.translate(0,-tire,0)
   rim.position.set(axle*d,tire,s*track);rim.rotation.order='YXZ'
   rims.push({rim,d})
  }
 }
 let shadow=new Batch(w)
 shadow.quad(V(-2.544,.045,-1.319),V(-2.544,.045,1.319),V(2.544,.045,1.319),V(2.544,.045,-1.319),0xffffff,37)
 for(let s of [-1,1])shadow.quad(V(1.78,.049,s*.601-1.11),V(1.78,.049,s*.601+1.11),V(10.2,.049,s*.601+1.11),V(10.2,.049,s*.601-1.11),0xffffff,38)
 add(shadow,vehicle,'shade')
 const sw=new Batch(w);steering(sw)
 const wheelBase=new T.Group()
 wheelBase.rotation.z=.448;wheelBase.position.set(.574,.878,0);vehicle.add(wheelBase)
 const ring=add(sw,wheelBase)
 const screen=cluster(w,vehicle)
 const person=new Batch(w)
 // The driver is seen only from outside. First person keeps full freedom to look back.
 person.ball(-.04,.851,0,.158,.288,.205,0x4e6860,0,16,12)
 person.ball(.034,1.219,0,.101,.139,.094,0xdfae83,0,15,10)
 person.cyl(.021,1.091,0,.064,.177,0xd4a981)
 person.ball(.009,1.294,0,.116,.099,.106,0x272523,0,18,12)
 person.rod(V(-.071,1.094,.215),V(.056,.638,-.176),.022,black)
 for(let s of [-1,1]){
  person.ball(.116,1.244,s*.046,.011,.007,.009,ink)
  person.ball(.009,1.208,s*.093,.022,.038,.014,0xd9aa7d)
  person.rod(V(-.032,1.012,s*.164),V(.197,.826,s*.258),.087,0x4e6860,0,10,.055)
  person.rod(V(.195,.826,s*.258),V(.551,.905,s*.182),.054,0x43635f,0,10,.035)
  person.ball(.555,.9,s*.182,.046,.05,.043,0xe0b58f)
 }
 const driver=add(person)
 function update(pose,u=null){
  vehicle.userData.active=!!pose
  if(!pose)return
  vehicle.position.copy(pose.p);vehicle.position.y+=pose.p.y===-12?.015:.005
  vehicle.rotation.set(u?.roll||0,-pose.a,(pose.slope||0)+(u?.lean||0)*.437,'YZX')
  lights.visible=!!u?.brake;reverse.visible=(u?.speed||0)<-.1
  for(let j=0;j<2;j++)indicators[j].visible=!!u&&((j*2-1)*u.steer>.168||!!u.transition)&&(u.elapsed+(u.transition?.t||0))%.81<.41
  driver.visible=!!u&&u.exterior>.527&&!u.transition
  glass.visible=!u||!!u.transition||u.exterior>.54
  const angle=u?.steer||0
  ring.rotation.x=angle*3.44
  for(let {rim,d} of rims){
   rim.rotation.y=d>0?-angle:0
   rim.rotation.z=-(u?.drive??0)/tire
  }
  for(let {door,s} of doors){
   const a=s===u?.side?u.open:0
   door.position.set(-1.128*smooth(clamp((a-.145)/.855)),0,s*.147*smooth(clamp(a/.261)))
  }
  screen(u)
 }
 update(null)
 return {update,vehicle,doors,ring,rims}
}
