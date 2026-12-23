import {Walker} from '../../transport/walking/walk.js'
import {places} from '../../world/layout/destinations.js'
import {V,P,sin,cos,pi,tau,hypot} from '../../core/geo.js'
// Small enamel directories at transfers and bifurcations. Angles describe the physical face.
// The print on the back is made separately, with a rotated plan and compass.
const sites=[
 [-27.4,80.5,0,'虹桥水庭','Water Court',[3,1,14]],
 [26.2,139.9,pi/2,'东栈南口','East Gate',[61,17,59]],
 [-137.18,96.6,0,'西庭','West Court',[10,18,14]],
 [150.96,96.8,0,'东庭','East Court',[27,17,59]],
 [89.4,-67.58,-pi*.5,'金融区','Exchange',[21,26,20]],
 [-208.7,-37.91,pi,'青圃','Orchard',[5,19,58]],
 [-16.2,-256.8,0,'北汀','North Campus',[31,6,1]],
 [204.2,-73.53,-pi*.5,'东岸','East Shore',[7,20,60]],
 [-5.7,-413.4,0,'北岸桥头','Northbank',[41,39,31]],
 [11.6,-683,0,'光穹南广场','Station Square',[40,41,44]],
 [-655.3,48.5,pi,'西埠站前','Dry Dock',[37,32,34]],
 [-592.7,-49.6,-pi/2,'港口长堤','Quayside',[33,37,34]],
 [-592.7,209.8,pi/2,'南船坞','South Dock',[35,34,37]],
 [652.2,51.6,pi,'东洲站前','Expo Quay',[51,46,47]],
 [627.4,-25.7,0,'会展滨水','Expo Walk',[47,48,51]],
 [809.7,-84.2,-pi/2,'泊月津','Old Pier',[49,50,48]],
 [709.2,245.8,-pi/2,'芦湾西','Reed Bay',[53,55,56]],
 [897.6,340.3,pi/2,'芦湾东','Estuary',[54,56,53]]
]
export function directories(w){
 const b=new Walker(w),result=w.directories=[]
 for(let [x,z,a,name,en,ids] of sites){
  const ca=cos(a),sa=sin(a)
  let ok=false
  outer:for(let j=0;j<=12;j++)for(let k=0;k<=j*7;k++){
   const angle=k*2.4,X=x+j*.39*cos(angle),Z=z+j*.39*sin(angle)
   if(places.some(p=>p.y<2&&p.y>=0&&hypot(p.x-X,p.z-Z)<3.1))continue
   if([0,.6,-.6,1.22,-1.22].some(d=>b.valid(X-sa*d,Z+ca*d,0)!==0))continue
   x=X;z=Z;ok=true;break outer
  }
  if(!ok)continue
  const index=result.length
  result.push({x,z,a,name,en,ids})
  const patina=x< -367||x>760&&z<0
  w.chunk('park','街区图 · '+name,g=>{
   const face=patina?0x685449:0x324646
   g.box(x,.142,z,.604,.237,.292,0xabaaa0,13,a)
   g.box(x,1.078,z,.531,1.839,.126,face,6,a)
   for(let s of [-1,1]){
    g.box(x+ca*s*.272,1.071,z+sa*s*.272,.027,1.886,.166,patina?0xa77649:0x74796d,6,a)
    const p=V(x-sa*.065*s,1.152,z+ca*.065*s)
    g.sign('^D'+index+(s===1?'f':'r'),p.x,p.y,p.z,.521,1.632,s===1?a:a+pi)
    g.box(x-sa*.079*s,1.98,z+ca*.079*s,.505,.013,.022,0xffecc6,27,a)
    for(let j=-2;j<=2;j++)g.box(x+ca*j*.077-sa*.067*s,.281,z+sa*j*.077+ca*.067*s,.051,.007,.008,0xb28a56,6,a)
   }
   g.box(x,2.019,z,.584,.032,.219,face,6,a)
  },{dist:78})
  w.block(0,x,z,.333)
 }
}
