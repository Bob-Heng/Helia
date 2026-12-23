// The north quay was a freight street. The civic conversion saved a piece of
// embedded track and the café trailer in its original kitchen siding.
import {V,P,polar,samples,lerp,rng,tint,pi,tau,sin,cos,min,max,abs,mix,hypot,atan2} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const iron=0x323a37,coal=0x282725,gasket=0x373533,steel=0x79796d,copper=0xb4814a,
 gold=0xe2b254,oak=0x925537,cedar=0xad7849,red=0x9c3c24,brick=0x974024,
 moss=0x145045,olive=0x35675a,white=0xe7ddbd,white2=0xd2c9ac,ink=0x163c34,
 linen=0xe9dbc3,amber=0xffdaa3,clay=0xbd9f75
const tx=-629.84,tz=-69.523
function tram(g){
 const at=V(tx,.103,tz),{map:m,box:b,sign}=shopFrame(g,at,0)
 // Bolsters, wheelsets and leaf springs, at the gauge of the embedded track.
 b(0,.573,0,10.973,.242,1.963,iron,6)
 b(0,.709,0,11.166,.149,2.393,oak,4)
 b(0,.767,0,11.404,.103,2.271,clay,4)
 for(let s of [-1,1]){
  let x=3.362*s
  for(let j of [-1,1]){
   let d=x+.731*j
   g.rod(m(d,.331,-1.028),m(d,.331,1.028),.101,steel,6,9)
   for(let k of [-1,1]){
    let z=.718*k
    g.rod(m(d,.333,z-.077),m(d,.333,z+.077),.339,coal,6,20)
    g.rod(m(d,.333,z-.095),m(d,.333,z+.095),.262,steel,6,20)
    for(let i=0;i<8;i++){
     let a=tau*i/8
     g.rod(m(d,.336,z+.102*k),m(d+cos(a)*.281,.336+sin(a)*.281,z+.102*k),.039,iron,6,5)
    }
    b(d,.39,.998*k,.237,.197,.23,steel,6)
    for(let y of [.313,.471])g.rod(m(d-.149,y,1.116*k),m(d+.149,y,1.116*k),.023,coal,6,5)
   }
  }
  for(let j of [-1,1]){
   b(x,.337,j*.962,2.142,.143,.164,iron,6)
   for(let y of [.419,.464,.509])g.tube(samples(8,t=>m(x+t*1.246-.623,y+.073*sin(t*pi),1.047*j)),.023,copper,6,4)
   if(j===-1)for(let i=0;i<8;i++){
    let X=i*.391-1.362
    b(X,.461,.841*s,.366,.341,.281,i===0?red:iron,6)
    b(X,.384,.991*s,.212,.037,.031,steel,6)
   }
  }
 }
 // Passenger carbody. The corner panels roll around the two end platforms.
 for(let s of [-1,1]){
  const curve=(u,y,off=0)=>m(s*(5.057+(.695+off)*cos(u*pi/2)),y,(1.217+off)*sin(u*pi/2))
  for(let [lo,hi,c,k] of [[.647,.774,iron,6],[.774,1.575,moss,6],[1.575,1.667,white2,6],[1.667,2.697,0x416469,1],[2.697,3.063,white,6]]){
   g.grid(18,1,(u,v)=>curve(u*2-1,mix(lo,hi,v)),c,k)
  }
  for(let y of [.753,.864,1.45,1.606,2.673,3.04])g.tube(samples(21,t=>curve(2*t-1,y,.027)),y===1.606?.062:.031,y<1?coal:copper,6,6)
  for(let j=-3;j<=3;j++)g.rod(curve(j/3,1.571,.011),curve(j/3,2.731,.011),.049,white,6,6)
  for(let j=-8;j<=8;j++){
   let a=curve(j/9,1.083,.018)
   g.ball(a.x,a.y,a.z,.012,.012,.012,copper,6,5,3)
  }
  // Two pressure buffers and the central shunting link.
  for(let j of [-1,1]){
   g.rod(m(5.36*s,.694,.776*j),m(5.97*s,.694,.776*j),.122,iron,6,10)
   b(5.977*s,.711,.776*j,.076,.297,.386,coal,6)
   g.rod(m(5.488*s,1.135,.785*j),m(5.753*s,1.135,.785*j),.121,iron,6,12)
   g.rod(m(5.751*s,1.135,.785*j),m(5.781*s,1.135,.785*j),.097,j===1?amber:0xcc6443,j===1?27:16,12)
  }
  g.tube(samples(20,t=>m((5.77+.326*sin(t*tau))*s,.661,.156*cos(t*tau))),.041,iron,6,6)
  b(5.762*s,2.872,0,.137,.431,1.096,ink,6)
  const front=m(5.837*s,2.877,0)
  g.sign('~3 06|WEST   PIER',front.x,front.y,front.z,.992,.368,-s*pi/2,'#ffeabb','#1c3930')
  b(5.253*s,.587,0,.683,.121,2.31,iron,6)
 }
 // Window bays retained on the water side. One large sliding serving hatch on the promenade side.
 for(let j=-5;j<=5;j++){
  let X=j*.915
  for(let s of [-1,1]){
   const open=abs(j)<=2&&s>0
   if(!open){
    b(X,1.149,s*1.184,.921,.825,.112,moss,6)
    b(X,1.055,s*1.249,.764,.431,.041,ink,6)
    b(X,1.077,s*1.271,.698,.363,.027,olive,6)
    b(X,2.098,s*1.193,.919,1.141,.068,0x425954,1)
    b(X,2.431,s*1.237,.818,.293,.057,0x395452,1)
    b(X,2.312,s*1.249,.922,.058,.072,white2,6)
    b(X,1.552,s*1.245,.933,.085,.109,white,6)
    for(let k of [-1,1]){
     b(X+k*.439,2.111,s*1.206,.066,1.161,.157,white,6)
     b(X+k*.439,1.127,s*1.247,.037,.659,.076,copper,6)
     for(let h of [1.372,.916]){
      const p=m(X+k*.421,h,s*1.294)
      g.ball(p.x,p.y,p.z,.018,.018,.015,gold,6,5,3)
     }
    }
   }else{
    b(X,1.051,s*1.123,.921,.573,.191,moss,6)
    for(let i=-3;i<=3;i++)b(X+i*.13,1.038,1.23,.116,.41,.046,olive,6)
   }
   b(X,2.868,s*1.207,.925,.426,.144,white,6)
  }
 }
 for(let s of [-1,1]){
  b(0,.767,s*1.237,10.185,.134,.091,ink,6)
  b(0,2.668,s*1.267,10.171,.031,.069,copper,6)
  b(0,.869,s*1.241,10.161,.042,.081,white,6)
  b(0,3.016,s*1.262,10.338,.097,.122,olive,6)
  for(let j of [3.43,4.501]){
   b(s*j,1.387,1.277,.028,1.991,.067,copper,6)
   b(s*j,1.689,1.336,.142,.034,.059,white2,6)
   g.rod(m(s*j,1.409,1.354),m(s*j,2.057,1.354),.033,copper,6,6)
  }
  b(s*3.971,.602,1.337,1.168,.103,.274,iron,6)
  for(let j=0;j<2;j++){
   b(s*3.971,.179+.206*j,1.577-.177*j,1.183,.078,.316,cedar,4)
   for(let h of [-1,1])g.rod(m(s*3.971+.476*h,.61,1.166),m(s*3.971+.476*h,.164,1.682),.051,iron,6,4)
  }
 }
 const roof=(t,v,h=0)=>m((v-.5)*(11.683-.731*abs(2*t-1)**2),3.032+.236*sin(t*pi)+h,(t-.5)*2.773)
 g.grid(22,1,(u,v)=>roof(u,v),white2,6)
 for(let s of [0,1]){
  for(let i=0;i<22;i++){
   const p=roof(i/22,s),q=roof((i+1)/22,s)
   g.quad(p,q,P(q,0,3.052+.103-q.y,0),P(p,0,3.052+.103-p.y,0),white,6)
  }
  g.tube(samples(22,t=>roof(t,s)),.066,olive,6,6)
 }
 for(let s of [-1,1]){
  b(s*2.81,3.35,0,3.671,.274,1.298,iron,6)
  for(let h of [3.273,3.363,3.446])for(let v of [-1,1])b(s*2.81,h,v*.66,3.72,.033,.139,steel,6)
  b(s*2.81,3.538,0,3.826,.11,1.567,olive,6)
  b(s*2.807,3.607,0,3.706,.061,1.454,0x29506b,7)
  for(let j=-2;j<=2;j++)b(s*2.809+j*.723,3.649,0,.041,.036,1.431,steel,6)
  b(0,3.521,.485*s,1.241,.131,.553,white2,6)
  for(let j=0;j<6;j++)b(0,3.591,(.236+j*.091)*s,1.106,.029,.04,iron,6)
 }
 // Retractable striped shade and the dark enamel destination box.
 const sun=(u,v)=>m(u,2.785-.302*v-.053*sin(pi*v),1.261+v*1.217)
 for(let s of [-1,1]){
  g.rod(m(2.287*s,1.83,1.211),sun(2.29*s,.93),.036,copper,6,7)
  g.rod(m(2.287*s,2.641,1.221),sun(2.29*s,.93),.023,gold,6,5)
 }
 for(let i=0;i<17;i++){
  let x=(i-8.5)*.291,c=i%2?linen:0xae452d
  g.grid(1,6,(u,v)=>sun(x+.291*u,v),c,28)
  g.grid(5,1,(u,v)=>P(sun(x+.291*u,1),0,-v*(.077+.054*sin(pi*u)),0),c,28)
 }
 b(0,3.204,1.301,4.338,.765,.171,ink,6)
 b(0,3.205,1.38,4.194,.661,.042,gold,6)
 sign(0,3.205,1.416,4.11,.594,'~5 六号车咖啡|TRAM    N° 6    COFFEE','#f9e7bd','#15473b')
 for(let j of [-1,1]){
  b(3.225*j,1.114,1.311,1.239,.486,.043,red,6)
  sign(3.225*j,1.114,1.338,1.184,.453,'~3 西埠|WEST   PIER','#ffdc98','#8b3829')
 }
 bar(g,m,b)
}
function bar(g,m,b){
 b(0,1.335,1.179,4.732,.127,.941,cedar,4)
 b(0,1.383,1.656,4.744,.037,.049,copper,6)
 b(0,1.024,1.523,4.587,.086,.352,oak,4)
 b(0,1.027,1.71,4.611,.098,.057,copper,6)
 b(0,1.133,-.816,4.785,.68,.593,ink,6)
 for(let j=-4;j<=4;j++){
  let x=j*.512
  b(x,1.183,-.477,.481,.467,.078,cedar,4)
  b(x,1.268,-.417,.16,.024,.035,gold,6)
  if(abs(j)%2===0)b(x,1.963,-.969,.04,1.627,.461,oak,4)
 }
 for(let j=0;j<3;j++){
  let y=1.516+.41*j
  b(0,y,-.913,4.713,.07,.524,oak,4)
  b(0,y+.031,-.657,4.731,.061,.031,gold,6)
  for(let i=0;i<18;i++){
   let u=(i-8.5)*.237,p=m(u,y+.169,-.822)
   g.cyl(p.x,p.y,p.z,.086,.258,[moss,red,0x713c25,0xf5cd84,0xd49d57][(i+j*3)%5],j===2?6:0,8,.093)
   g.cyl(p.x,p.y+.136,p.z,.074,.05,iron,6,8)
   b(u,y+.163,-.732,.104,.077,.018,white,0)
  }
 }
 for(let x of [-1.816,-.623,.711,1.85]){
  g.rod(m(x,2.603,.564),m(x,3.067,.564),.016,iron,6)
  let p=m(x,2.621,.564)
  g.cyl(p.x,p.y,p.z,.153,.136,copper,6,12,.052)
  g.ball(p.x,p.y-.098,p.z,.087,.076,.086,amber,27,10,5)
  g.rod(m(x,1.036,1.621),m(x,.763,1.251),.023,steel,6,5)
 }
 // Pressure machine, two group heads, stacked cups, grinder and pastry trays.
 b(1.45,1.474,.937,.973,.156,.56,iron,6)
 b(1.45,1.767,.897,.994,.524,.491,red,6)
 b(1.45,1.989,.928,1.035,.064,.535,copper,6)
 for(let x of [1.214,1.674]){
  b(x,1.764,1.161,.396,.204,.077,steel,6)
  g.rod(m(x,1.821,1.198),m(x,1.821,1.246),.064,linen,6,12)
  g.rod(m(x,1.685,.621),m(x-.113,1.655,.466),.017,iron,6,5)
 }
 let h=m(.694,1.682,1.019)
 g.cyl(h.x,h.y,h.z,.131,.461,moss,6,12)
 g.cyl(h.x,h.y+.365,h.z,.071,.239,0x593628,6,13,.161)
 g.cyl(h.x,h.y+.502,h.z,.178,.037,coal,6,14)
 for(let i=0;i<7;i++){
  let x=i<4?1.096+i*.231:-.996-i*.157
  for(let j=0;j<(i<4?2:6);j++){
   let p=m(x,(i<4?2.073:1.464)+j*(i<4?.086:.029),i<4?.926:1.38)
   g.cyl(p.x,p.y,p.z,.044,.124,white,0,8,.064)
   g.cyl(p.x,p.y+.06,p.z,.065,.012,0x7d603a,4,8)
  }
 }
 for(let j=0;j<2;j++){
  b(-1.31,1.449+j*.245,.936,1.407,.047,.542,oak,4)
  for(let s of [-1,1])b(-1.31+s*.675,1.692,.935,.043,.523,.566,gold,6)
  for(let n=0;n<4;n++)for(let i=0;i<2;i++){
   let p=m(-1.762+n*.305,1.545+.245*j,.836+.228*i)
   g.ball(p.x,p.y,p.z,.123,.071,.088,j===1?0xd69852:0xb05926,28,10,5)
   for(let d of [-1,1])g.rod(P(p,d*.046,.066,-.039),P(p,d*.046-.024,.067,.041),.009,0xf4d283,28,5)
  }
 }
 b(-1.309,1.951,.927,1.441,.04,.592,copper,6)
 b(-1.309,1.918,1.241,1.329,.035,.041,amber,27)
}
function track(g){
 const lo=-648.284,hi=-413.143
 // Paving panels, drain channels at the paving transition, inset rail and check rail.
 const n=39,w=(hi-lo)/n
 for(let i=0;i<n;i++){
  let x=lo+w*(i+.5)
  g.box(x,.033,tz,w-.032,.096,3.907,tint(0x9f9583,1+.06*sin(i*1.42)),20)
  for(let t of [-1,1]){
   g.box(x,.082,tz+2.039*t,w-.004,.057,.199,iron,6)
   g.box(x,.099,tz+2.153*t,w-.003,.026,.033,steel,6)
   if(i<12)for(let j=0;j<12;j++)g.box(lo+w*(i+(j+.5)/12),.108,tz+2.039*t,.034,.012,.193,steel,6)
   for(let k=0;k<5;k++){
    let a=x+(k-2)*1.203
    g.box(a,.085,tz+.723*t,.239,.024,.427,steel,6)
    for(let l of [-1,1])g.cyl(a,.113,tz+(.733+.184*l)*t,.033,.031,iron,6,5)
   }
  }
 }
 for(let s of [-1,1]){
  for(let [d,h,c,m] of [[.691,.083,coal,.197],[.718,.117,steel,.083],[.611,.099,iron,.042]]){
   g.box((lo+hi)*.5,h,tz+s*d,hi-lo,.031,m,c,6)
  }
  // A turnout buried in flush pavers continues to the old receiving shed.
  const rail=t=>V(-581.18+55.326*t,.146,tz+.716*s-4.582*(1-cos(pi*t))*.5)
  g.strip(samples(48,rail),.195,coal,6)
  g.strip(samples(48,rail),.081,steel,6,0,.011)
  g.box(-497.745,.088,tz+.716*s-4.582,55.907,.064,.195,iron,6)
  g.box(-497.745,.134,tz+.716*s-4.582,55.907,.042,.081,steel,6)
 }
 for(let x of [lo,hi]){
  g.box(x,.133,tz,.168,.14,1.88,iron,6)
  for(let j=-3;j<=3;j++)g.box(x,.193,tz+j*.259,.174,.077,.147,0xdda243,6)
 }
 // Brass seam and inset transverse lines break up the long walking surface.
 for(let x=-647.683;x< -415;x+=5.719){
  const center=-60-.000184*(x+579)**2,north=min(center+4.525,-54.2)
  g.box(x,.043,(north+67.25)/2,.041,.026,north+67.25,0x65564a,6)
  if(cos(x)>.15)g.box(x+.122,.051,-66.15,.051,.027,1.964,copper,6)
 }
}
function passengers(w){
 w.visits.push(({idle,run})=>{
  // The barista stands on the trailer floor. Queue stays to the side of the tram.
  for(let [u,v,a] of [[-.456,.149,.01],[1.464,.14,-.67]])idle(tx+u,tz+v,0,a,'serve',{h:.918,scale:.964},false)
  for(let [u,v,a] of [[-1.083,2.407,2.96],[.141,2.325,3.3],[1.44,2.27,3.84],[1.846,3.358,3.55],[3.382,2.914,2.57],[2.568,3.93,-2.22]])idle(tx+u,tz+v,0,a,'shop')
  for(let [x,z,a] of [[-641.318,-72.105,2.41],[-641.959,-72.116,-2.78],[-618.428,-75.373,3.31],[-625.399,-77.116,3.085],[-584.459,-74.181,2.35]])idle(x,z,0,a,'talk')
  run([[-645.477,-73.387],[-639.82,-73.395],[-628,-73.249],[-615.19,-73.167],[-598.227,-72.401],[-574.153,-71.59]],0,12,1.096)
  run([[-645.971,-58.32],[-616.24,-57.181],[-581.55,-57.109],[-542.78,-57.41]],0,16,1.36)
 })
}
export function siding(w){
 w.chunk('park','西埠 · 六号车',tram,{dist:415})
 w.chunk('park','西埠 · 旧月台嵌轨',track,{dist:338})
 w.block(0,tx,tz,5.979,1.331)
 w.block(0,tx,tz+1.39,4.897,.357)
 for(let [x,z,a,s] of [[-634.932,-67.243,.764,4],[-624.65,-67.445,-.274,1]]){
  w.instance('park','小黑板 '+s,x,.102,z,1,a,{dist:72})
  w.block(0,x,z,.453)
 }
 passengers(w)
}
