// A small public lift at the north terrace of the east court. Passengers
// remain on the dry side of the existing glazed tunnel wall.
import {V,P,pi,abs,cos,sin,max,min,clamp,floor} from '../../core/geo.js'
import {roadPalette,roleOf,roadOrder} from './roadKey.js'
import {laneWidth} from './interchange.js'
import {sill,slot,carve} from '../../core/carve.js'
import {display,jp} from '../../ui/signage/displays.js'
const X=152.815,Z=60.043,lip=2.043
const pale=0xe4d8bf,wood=0xa97548,iron=0x374643,teal=0x356558,warm=0xffe1ae
export function overlook(w){
 const name='东庭观览梯'
 const portal=y=>({x:X,z:Z+lip+2.03,tx:X,tz:Z,eye:1.824})
 const l={x:X,z:Z,id:'E2',r:4.438,name,levels:[-5,-20],station:true,portal,
  directory:[{title:'东庭下沉花园',code:'M',y:-5},{title:'隧道观览廊',code:'B2',y:-20}]}
 w.lifts.push(l)
 // Open the same shaft through the garden, the utilities mezzanine and
 // the soffit. A collar below each landing closes the slab edge.
 const aperture=slot(X,-12.327,Z,3.414,15.971,3.526)
 for(let m of w.chunks){
  if(m.name==='东庭 · 四季下沉花园'||m.name==='观览廊顶板'||m.name==='设备层背景')carve(m.geometry,[aperture])
 }
 w.access.inlets.push(aperture)
 const slab=w.floors.find(f=>f.y===-20&&abs(f.x-150.81)<.1)
 if(slab){slab.x=151.28;slab.w=3.607}
 for(let y of [-5,-20]){
  const up=y===-20
  const h=up?5.414:4.348
  w.block(y,X,Z,2.021,1.983)
  w.chunk(up?'roads':'concourse',name+' · '+(up?'B2':'M'),g=>{
   const box=(u,k,v,a,b,c,t,f=6)=>g.box(X+u,y+k,Z+v,a,b,c,t,f)
   box(0,h/2,0,3.947,h,3.91,teal,13)
   for(let j of [-1,1]){
    box(j*1.895,h/2,1.983,.146,h,.135,iron)
    box(j*1.663,1.23,2,.343,.586,.074,iron)
    box(j*1.663,1.237,2.05,.187,.101,.029,0x72edbb,5)
    box(j*.985,1.239,1.997,.044,2.482,.046,warm,5)
    for(let i=0;i<13;i++)box(j*1.992,2.124,1.809-i*.292,.091,4.252,.069,wood,4)
    box(j*1.344,1.206,1.974,.059,2.412,.097,wood,4)
   }
   box(0,.102,0,4.101,.202,3.981,iron)
   box(0,2.545,1.992,2.679,.137,.058,iron)
   box(0,3.143,1.991,3.731,.814,.086,iron)
   g.way({code:'E2',title:up?'东庭花园':'隧道观览廊',sub:up?'East Court':'Tunnel Gallery',tone:'lift',icon:'lift'},X,y+3.143,Z+2.041,3.69,.772,0)
   box(0,3.662,0,4.122,.151,4.061,wood,4)
   box(0,3.609,2.141,3.942,.051,.388,pale)
   box(0,3.566,2.174,3.722,.027,.153,warm,5)
   if(!up){
    box(0,h-.041,0,4.074,.114,4.084,pale)
    box(0,h+.044,0,3.876,.075,3.9,0x58834a,2)
    for(let i=-2;i<=2;i++)w.instance('concourse','flowers',X+i*.745,y+h+.089,Z,.826,i,{dist:141})
   }
   box(0,.007,2.351,2.874,.017,.672,0xa39b81,6)
   for(let j=-8;j<=8;j++)box(j*.143,.02,2.735,.064,.013,.203,0xd5af51)
   sill(g,X,y,Z+lip,0,X,Z)
  },{court:!up,dist:153})
 }
 // Reading rail, light coves, a section through the two levels and a
 // diagram using exactly the same coordinates as the moving fleet.
 const body=w.chunk('roads','观览廊 · 会展东路交通图',g=>{
  for(let i=0;i<13;i++){
   let z=54+i*3.273
   for(let x of [147.981,153.99])g.box(x,-14.773,z,.103,.042,3.22,warm,5)
   g.box(151.401,-19.994,z,7.474,.014,.017,0x38423e,6)
  }
  for(let z of [58,68,80,89]){
   g.box(148.086,-19.119,z,.346,.051,3.181,wood,4)
   g.box(148.098,-19.158,z,.263,.059,3.161,iron,6)
   for(let d of [-1,1]){
    g.box(148.038,-19.558,z+d*1.31,.081,.87,.082,iron,6)
    g.box(148.038,-19.937,z+d*1.31,.248,.114,.245,iron,6)
   }
   w.block(-20,148.067,z,.211,1.626)
  }
  for(let z of [68.424,84.162,91.013]){
   g.box(154.807,-19.788,z,.71,.407,2.94,iron,6)
   for(let r=0;r<6;r++)g.box(155.036-.108*r,-19.543,z,.093,.076,3.047,wood,4)
   w.block(-20,154.797,z,.358,1.52)
  }
  g.box(155.102,-17.996,84,.2,2.391,7.121,iron,6)
  g.box(154.987,-18.004,84,.076,2.248,6.964,0xc6b084,6)
  g.way({title:'东庭花园',sub:'Lift to East Court',code:'M',icon:'lift',dir:'left',tone:'lift'},155.205,-17.252,90.881,3.078,.622,pi/2)
  g.way({title:'电梯',sub:'Lift',icon:'lift',code:'E2',dir:'right',tone:'lift'},151.322,-17.314,53.152,3.735,.72,0)
 },{dist:122})
 const panel=display(body,6.883,2.174,154.934,-18,84,pi/2,1440)
 const items=roadOrder.flatMap(role=>w.network.underEdges.filter(e=>roleOf(e)===role&&e.kind!=='选道'&&e.lane!==laneWidth))
 const sketch=t=>panel(Math.floor(t*5),(c,W,H)=>{
  const line=(x,z,X,Z,w,color)=>{
   c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.stroke()
  }
  const dot=(x,z,r,col)=>{
   c.fillStyle=col;c.beginPath();c.arc(x,z,r,0,2*pi);c.fill()
  }
  c.fillStyle='#112e30';c.fillRect(0,0,W,H)
  c.fillStyle='#dfc891';c.font='600 25px Arial';c.fillText('02    /    EAST COURT',49,54)
  c.fillStyle='#f6edd8';c.font='500 67px'+jp;c.fillText('城下车流',44,123)
  c.fillStyle='#8eaea6';c.font='400 23px Arial';c.fillText('BENEATH  THE  CITY',48,182)
  const levels=[[' M','花园与步行街','−5 m','#aacda7'],['B1','东西向车道','−12 m','#edbe70'],['B2','南北向车道','−20 m','#72bdca'],['M1','潮汐线站台','−29 m','#85a493']]
  for(let i=0;i<levels.length;i++){
   const [code,title,y,col]=levels[i],z=237+i*51
   line(47,z,83,z,8,col)
   c.fillStyle=col;c.font='bold 24px Arial';c.fillText(code,99,z)
   c.font='400 25px'+jp;c.fillStyle='#f6f0e1';c.fillText(title,158,z)
   c.fillStyle='#9dc4bb';c.font='400 23px Arial';c.fillText(y,342,z)
  }
  c.save()
  c.beginPath();c.rect(445,24,651,H-48);c.clip()
  const X=x=>770+x*.992,Z=z=>H*.5+z*.992
  for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++)dot(X(i*48),Z(j*48),1.812,'#799892')
  for(let e of items){
   const key=roadPalette[roleOf(e)]
   c.lineWidth=key.width*.673
   c.strokeStyle=key.dark
   c.beginPath()
   for(let p of e.curve)c.lineTo(X(p.x),Z(p.z))
   c.stroke()
  }
  let fleet=0
  for(let obj of w.traffic){
   const p=obj.position
   if(abs(p.x)>315||abs(p.z)>199||p.y>-8||obj.userData.waiting)continue
   dot(X(p.x),Z(p.z),3.012,p.y<-15?'#b1e4dc':'#ffe1ac')
   fleet++
  }
  c.restore()
  dot(X(151),Z(74),10.12,'#f4f1de');dot(X(151),Z(74),6.22,'#c55332')
  line(X(151)+9,Z(74)+3,1122,Z(74)+3,1.231,'#d9caad')
  c.fillStyle='#f0e2bb';c.font='500 28px'+jp;c.fillText('观览廊',1131,Z(74)+3)
  c.fillStyle='#719d92';c.font='500 21px Arial';c.fillText('YOU ARE HERE',1131,Z(74)+39)
  dot(1164,68,7.21,'#90cf93')
  c.fillStyle='#cee4c5';c.font='500 25px'+jp;c.fillText('实时车流',1196,68)
  c.fillStyle='#8eaea6';c.font='400 21px Arial';c.fillText('LIVE  TRAFFIC',1196,105)
  c.fillStyle='#fcf7ec';c.font='400 48px Arial';c.fillText(String(fleet).padStart(2,'0'),1159,166)
  c.font='400 23px'+jp;c.fillText('辆在途',1239,169)
  c.fillStyle='#c7cfbe';c.font='400 20px'+jp;c.fillText('中央岛  /  地下路网',1132,405)
 })
 sketch(0)
 const view=w.access.view
 w.access.view=(p,t,cut)=>{
  view(p,t,cut)
  if(!cut&&p.y< -14&&abs(p.x-X)<18&&abs(p.z-80)<33)sketch(t)
 }
}
