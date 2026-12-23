import {V,P,pi,tau,sin,cos,round,samples,rng} from '../../core/geo.js'
import {polyBlock,bounds} from '../../core/polygon.js'
import {slot,carve} from '../../core/carve.js'
import {plotStair as q} from '../layout/mallPlan.js'
import {stairDatum,atAccess} from '../../transport/rail/stationMap.js'
import {frame,stairFlight} from '../../transport/walking/access.js'
import {slab,shopFrame,forEdge,rect,cream,brass,oak,glow,black} from '../commerce/retailKit.js'
import {seedRegister,drawing,plantName,index} from './seedRegister.js'
import {plantLibrary,openHouse,vine} from './seedPlants.js'
const copper=0xbd7944,patina=0x316655,zinc=0x53736e,stone=0xd7cfb5,cane=0xbf9261
// A party wall at each end fixes both entry dimensions. The terraced
// opening stays east of the foundations of the two existing greenhouses.
const floor=[[229.066,-53],[234.927,-53],[234.927,-49.26],[239.822,-45.172],[240.516,-39.931],[245.99,-37.77],[247.243,-33.281],[247.243,-21.519],[245.692,-18.408],[240.234,-15.26],[237.482,-8.54],[237.482,-3],[231.297,-3],[231.297,-8.228],[230.265,-14.249],[230.265,-43.643],[229.066,-46.176]]
const mouth=[[231.32,-31.65],[234.52,-35.61],[243.758,-35.61],[245.913,-31.68],[245.913,-23.8],[244.255,-21.38],[235.92,-21.38],[231.32,-24.7]]
const deck=rect(230.132,247.535,-37.618,-19.217)
const outer={code:'B4',title:'空中农场',sub:'Sky Harvest',tone:'exit',dir:'up'}
const inner={code:'IT',title:'漫潮社',sub:'Ink Tide',tone:'bronze',dir:'up'}
const bay={code:'M1',title:'望海住区',sub:'Ocean Residence',icon:'train',tone:'rail',dir:'up'}
function opening(w){
 let a=bounds(deck)
 const cut=slot(a.x,-.443,a.z,a.r*2-.032,2.375,a.d*2-.031)
 for(let m of w.chunks){
  const l=m.userData
  if(l.dynamic||l.citizen||l.cabin||m.isInstancedMesh)continue
  if(l.layer==='land'||m.name.startsWith('沿街步道')||m.name==='滨水花圃与步行带')carve(m.geometry,[cut])
 }
 w.access.inlets.push(cut)
 w.floors.push({y:-5,...bounds(floor)})
 w.rect(-5,232,-53,5.815,.28)
 w.rect(-5,234.389,-3,6.016,.28)
 w.rect(0,a.x,a.z,2*a.r+.034,2*a.d+.034)
 polyBlock(w,0,mouth)
}
function gallery(w,g){
 slab(g,-4.989,floor,[],stone,23,.332,0xa19478,13,patina)
 slab(g,-.471,floor,[mouth],0xaaa79b,13,.274,0xe5d7bd,13,patina)
 forEdge(floor,([x,z],[X,Z],l,a,i)=>{
  if(i===0||i===11)return
  let F=shopFrame(w,g,x,-5,z,a),{box,p,block}=F,W=l/2
  block(W,.024,l+.118,.169)
  box(W,2.012,0,l+.036,4.438,.178,i===14?0xbb8564:stone,i===14?19:13)
  box(W,.186,.108,l+.028,.361,.128,patina)
  box(W,3.874,.118,l+.021,.727,.222,patina)
  box(W,3.502,.207,l,.037,.054,glow,27)
  box(W,.388,.119,l,.028,.083,brass)
  const n=Math.ceil(l/1.861)
  for(let j=0;j<n;j++){
   const u=(j+.5)*l/n
   if(i===14&&z-u> -36.9&&z-u< -18.955)continue
   if(i===6)continue
   box(u,1.995,.097,l/n-.049,2.996,.053,j%2?0xc58e6a:0xbd805c,19)
   box(u,1.25,.134,l/n-.054,.092,.091,patina)
   box(u,1.889,.146,l/n-.189,.056,.101,brass)
   if(l/n>1.2&&i!==13){
    let id=(i+j)%8
    box(u,2.735,.153,.836,1.271,.086,black)
    drawing(g,F,u,2.793,.204,.729,id)
    F.sign(plantName(id),u,2.237,.204,.683,.147,'#f7ebc5','#1b4238')
    box(u,3.358,.284,.946,.089,.279,copper)
    box(u,3.308,.323,.817,.036,.138,glow,27)
   }
  }
 })
 // Three brushed steel strips mark the older structure. The new surface
 // follows a different direction between the two party walls.
 for(let [x,z,W]of [[232,-52.513,5.754],[234.38,-3.449,5.831]]){
  for(let k of [-1,0,1])g.box(x,-4.981,z+.134*k,W,.022,k?.059:.154,k?brass:patina,6)
 }
 const p=[[232,-52.784],[232,-47.292],[234.297,-43.14],[235.23,-37.733],[237.37,-31.477],[237.796,-24.364],[234.394,-10.164],[234.394,-3.796]]
 const l=p.map(([x,z])=>V(x,-4.972,z))
 for(let d of [-1,1]){
  g.strip(l,.072,zinc,6,d*1.862)
  g.strip(l,.034,brass,6,d*1.733)
 }
 for(let [x,z,i] of [[232,-52.12,0],[234.233,-39.666,1],[234.382,-7.593,2]]){
  if(w.visitor&&i!==1)continue
  const data=i===0?{title:'种子庭',sub:'Seed Library',tone:'exit',dir:'up'}:i===1?inner:bay
  const reverse=i===2?{...outer,title:'种子庭 · 农场',sub:'Seeds / Sky Harvest'}:outer
  g.way(reverse,x,-2.026,z,3.402,.601,0,data)
  for(let s of [-1,1])g.rod(V(x+s*1.319,-1.734,z),V(x+s*1.319,-.714,z),.022,brass,6,7)
 }
 // Close the strip between the back of the shop bays and the new portal.
 g.box(229.132,-3.101,-52.837,.299,4.028,.412,patina)
 g.box(234.907,-3.082,-52.967,.254,4.089,.348,patina)
 for(let j=0;j<3;j++){
  const x=235.611+j*.353,z=-42.223-j*.255
  g.ring(x,-1.237+j*.187,z,1.268+j*.614,.031,brass,6,36,.648)
  g.ring(x,-1.278+j*.187,z,1.268+j*.614,.027,glow,27,36,.648)
  for(let s of [-1,1])g.rod(V(x+(1.268+j*.614)*s,-1.253+j*.187,z),V(x+(1.268+j*.614)*s,-.653,z),.017,brass,6,5)
 }
 for(let [i,z]of [-8.496,-11.369,-14.207,-17.282,-19.784].entries()){
  const x=234.294+i*.351,r=2.546+i*.592
  for(let s of [-1,1]){
   g.rod(V(x+s*r,-.742,z),V(x+s*r*.88,-1.24,z),.051,brass,6,6)
   g.box(x+s*r*.851,-1.199,z,.118,.13,.221,brass)
  }
  g.box(x,-1.221,z,1.726*r,.134,.216,cane,4)
  g.box(x,-1.291,z,1.641*r,.058,.133,glow,27)
 }
}
function publicStair(w,g){
 const {p,box,way}=frame(q)
 stairFlight(g,q)
 const at=(u,t,y=0)=>atAccess(q,u,t,stairDatum(q,t)+y)
 for(let s of [-1,1]){
  const u=s*1.223
  g.grid(64,1,(t,v)=>at(u,q.run*t,.058+v*.865),0x82bdb7,25)
  g.tube(samples(60,t=>at(u,q.run*t,.964)),.044,copper,6,8)
  g.grid(64,1,(t,v)=>at(u,q.run*t,v*.453-.272),patina,6)
  g.tube(samples(60,t=>at(u,q.run*t,.176)),.018,glow,27,5)
  for(let j=0;j<10;j++)g.rod(at(u,q.run*j/9),at(u,q.run*j/9,.968),.021,zinc,6,6)
 }
 g.grid(72,1,(u,v)=>at((v-.5)*2.484,q.run*u,-.267),zinc,6)
 for(let v of [1.761,5.34,7.65]){
  const p=at(0,v,-.226),h=p.y+5
  g.cyl(p.x,p.y-h/2,p.z,.197,h+.138,zinc,6,12,.28)
 }
 w.block(-5,q.x,(q.ez+q.z)/2,1.324,q.run/2-.073)
 for(let d of [-1,1]){
  const x=q.x+d*1.489
  g.box(x,1.606,-21.097,.108,3.411,.141,patina)
  w.block(0,x,-21.097,.113)
 }
 g.box(q.x,3.136,-21.109,3.277,.142,.186,copper)
 g.way({title:'种子庭',sub:'Seed Library',icon:'stairs',code:'M',tone:'exit'},q.x,2.758,-21.066,2.768,.578,0,{title:'育苗圃',sub:'Nursery',tone:'exit',dir:'up'})
}
// Irrigation is gravity-fed. Water collected at the rail travels down
// the scuppers and returns to the cistern under the lowest trough.
function waterSteps(w,g){
 const F=shopFrame(w,g,247.225,-5,-27.416,pi/2),{box,p,block}=F
 const rnd=rng(9162)
 block(0,.756,11.287,1.629)
 box(0,.48,.893,11.201,.934,1.358,stone,13)
 box(0,.089,1.586,11.224,.157,.209,patina)
 for(let b of [-1,1]){
  for(let i=0;i<6;i++){
   const u=b*(.517+.973*i)
   box(u,2.419,.168,.053,3.744,.136,zinc)
   box(u,3.238,.199,.09,2.361,.192,copper)
  }
  const u=b*5.284
  g.rod(p(u,.276,1.315),p(u,4.562,1.315),.075,copper,6,12)
  for(let v of [.571,1.773,3.297,4.115]){
   g.rod(p(u,v,1.315),p(u,v,.092),.039,zinc,6,7)
   g.rod(p(u,v-.061,1.315),p(u,v+.061,1.315),.091,zinc,6,12)
  }
 }
 for(let i=0;i<4;i++){
  let c=i%2?0xad6949:0xa06041
  for(let j=0;j<3;j++){
   const u=(j-1)*3.591+.098*sin(i*7+j),h=.699+.757*i+.132*cos(i+j*2.6),v=1.279-i*.197
   box(u,h,v,3.569,.459,.557,c,13)
   box(u,h-.218,v,3.581,.074,.579,patina)
   box(u,h+.244,v,3.587,.069,.616,0xc28557,13)
   box(u,h+.279,v,3.452,.027,.436,0x4d3829,9)
   for(let k=0;k<10;k++){
    const s=u+k*.341-1.539,t=v+rnd(-.094,.095)
    const a=p(s,h+.269,t)
    w.instance('concourse',j===0&&i>1?'东岸种苗 · 紫苏':'shrub',a.x,a.y,a.z,rnd(.313,.687),rnd(0,tau),{retail:'SG',dist:69})
   }
   const y=h-.15
   for(let s of [-1,1]){
    box(u+1.271*s,y-.086,v-.153,.074,.094,.745,zinc)
    g.rod(p(u+1.271*s,y-.289,.14),p(u+1.271*s,y-.103,v+.082),.028,zinc,6,6)
   }
  }
 }
 // The copper trough under the coping faces the open side of the stair.
 box(0,4.413,1.321,10.68,.274,.491,patina)
 box(0,4.506,1.331,10.73,.101,.523,copper)
 box(0,4.499,1.322,10.465,.142,.422,0x564525,9)
 for(let i=0;i<24;i++){
  let a=p(-4.944+i*.426,4.562,1.431)
  w.instance('concourse','shrub',a.x,a.y,a.z,rnd(.256,.488),rnd(0,tau),{retail:'SG',dist:64})
 }
 for(let i=0;i<20;i++){
  let a=p(-5.075+i*.529,4.564,1.431)
  vine(g,a,rnd,rnd(.469,2.269),1)
 }
 for(let j=0;j<4;j++){
  let u=-4.811+3.214*j
  g.rod(p(u,4.05,.15),p(u,4.384,1.367),.047,patina,6,6)
  g.rod(p(u,4.231,.152),p(u,4.328,1.367),.032,brass,6,6)
 }
}
function displayBed(w,g,x,z,y,W,D,k,a=0){
 const F=shopFrame(w,g,x,y,z,a),{box,p,block}=F
 block(0,0,W+.084,D+.044)
 box(0,.295,0,W,.57,D,patina)
 box(0,.114,0,W+.07,.082,D+.068,zinc)
 box(0,.511,0,W+.094,.161,D+.084,stone,13)
 box(0,.577,0,W-.056,.053,D-.061,0x4c392b,9)
 const n=Math.ceil(W/.481),r=rng(round(721+x*69+z*21))
 for(let i=0;i<n;i++){
  const c=p(W*((i+.5)/n-.5),.582,r(-.085,.085))
  w.instance(y===0?'park':'concourse',k==='green'?'shrub':'东岸种苗 · '+index[k][0],c.x,c.y,c.z,r(.558,.934),r(0,tau),{retail:'SG',dist:62})
 }
}
function teachingTerrace(w,g){
 const r=rng(411)
 waterSteps(w,g)
 const F=shopFrame(w,g,230.347,-5,-18.256,-pi/2),{box,p,block,sign}=F
 block(.131,.58,5.775,1.061)
 for(let j of [-1,1]){
  const u=j*2.333
  box(u,.323,.6,1.003,.637,1.188,patina)
  box(u,.628,.6,1.064,.087,1.247,cream,13)
  box(u,.675,.6,.917,.025,1.101,0x513d29,9)
  const b=p(u,.67,.571)
  w.instance('concourse','shrub',b.x,b.y,b.z,1.151,j,{retail:'SG',dist:77})
 }
 for(let j of [0,1,2,3,4]){
  let v=.292+j*.131
  box(0,.482,v,3.656,.067,.115,oak,4)
 }
 for(let j of [0,1,2,3])box(0,.62+j*.147,.237,3.644,.126,.069,cane,4)
 for(let u of [-1.589,.161,1.569]){
  box(u,.254,.592,.087,.487,.082,patina)
  box(u,.393,.561,.092,.086,.729,patina)
  box(u,.722,.168,.081,.849,.101,patina)
 }
 box(0,2.718,.115,4.457,1.411,.13,patina)
 box(0,2.708,.199,4.313,1.314,.034,cane,4)
 sign('~6 社区育苗课|OPEN   NURSERY   CLASS',-1.146,3.021,.228,1.756,.49,'#f9f0d8','#315449')
 sign('~3 周日  09.30|玻璃温室   ·   南门',1.133,3.019,.219,1.732,.476,'#264a38','#eee2bb')
 for(let j=0;j<8;j++){
  const u=(j-3.5)*.506
  drawing(g,F,u,2.424,.232,.409,j)
  box(u+.012,2.663,.252,.056,.048,.019,r()<.52?copper:patina)
 }
 for(let j of [-1,1]){
  box(1.688*j,3.386,.353,.041,.081,.527,copper)
  box(1.688*j,3.331,.594,.48,.047,.104,glow,27)
 }
 displayBed(w,g,230.896,-34.557,-5,6.003,.879,4,-pi/2)
 displayBed(w,g,239.298,-42.037,-5,3.857,.83,2,pi/2-.119)
 displayBed(w,g,242.183,-37.954,-5,3.734,.747,'green',.382)
 displayBed(w,g,244.104,-18.494,-5,2.618,.931,'green',pi-.521)
}
// A new strip of fired pavers gathers both farm entrances. A narrow
// bronze thread guides the eye around the turn to the public stair.
function passage(w,g){
 const foot=[[207.578,-44.487],[212.527,-44.487],[212.527,-8.262],[229.481,-8.262],[229.481,-37.701],[230.124,-37.701],[230.124,-19.244],[247.735,-19.244],[248.587,-9.505],[247.31,-3.163],[209.572,-3.163],[207.578,-4.073]]
 slab(g,.073,foot,[],0xc9a788,22,.107,stone,13,zinc)
 for(let y of [.083,.085]){
  const z=y===.083?-5.482:-5.578
  const p=[[209.675,z],[228.774,z],[230.119,z-.151],[231.153,z-.522],[232.669,z-1.377],[233.776,z-2.361],[236.848,z-7.112],[238.494,z-8.495],[241.582,z-11.845],[242.35,z-13.141],[242.36,-21.211]]
  g.strip(p.map(([x,z])=>V(x,y,z)),.051,y===.083?patina:brass,6,y===.083?-.041:.039)
 }
 const route=[[210.169,-43.512],[212.13,-45.079],[217.246,-45.836],[225.168,-45.622],[231.26,-44.827],[237.768,-41.037],[246.285,-37.061],[248.682,-32.547],[248.429,-22.52],[245.945,-10.712],[244.321,-3.186]]
 // This outer path laps over the edges of the old paths but stays
 // outside the new court and below the gallery thresholds.
 g.strip(route.map(([x,z])=>V(x,.091,z)),3.974,0xd5bea3,22)
 const Z=rect(218.778,223.187,-45.738,-43.536)
 slab(g,.081,Z,[],0xc8ae90,22,.098,stone,13,zinc)
 for(let j=0;j<3;j++)displayBed(w,g,230.158,-10.637-j*3.189,0,2.996,.939,j?'green':7,-pi/2)
 displayBed(w,g,236.739,-4.162,0,3.412,.89,5)
 for(let j=0;j<2;j++){
  displayBed(w,g,236.313+j*2.29,-36.404,0,2.133,.818,'green')
  displayBed(w,g,236.915+j*2.146,-20.503,0,2.028,.931,j===0?4:'green')
 }
 // Low-level markers at the turn and a return rail. No overhead box
 // between the nursery doors and the launch hall.
 for(let [x,z,a,info] of [[230.528,-9.259,0,{title:'种子庭',sub:'Seed Library',icon:'stairs',tone:'exit',dir:'right',code:'M'}],[239.861,-20.486,.051,{title:'温室巷',sub:'Greenhouse Lane',tone:'exit',dir:'right',code:'M'}]]){
  const F=shopFrame(w,g,x,0,z,a)
  for(let u of [-.716,.716])F.box(u,1.005,0,.07,1.902,.094,patina)
  F.box(0,1.886,0,1.745,.06,.274,copper)
  F.way(info,0,1.633,.036,1.682,.412,false,outer)
  F.block(0,0,1.577,.133)
 }
}
function garden(w,g){
 slab(g,.068,deck,[mouth],0xcab18d,22,.447,stone,13,patina)
 forEdge(mouth,([x,z],[X,Z],L,a,i)=>{
  const F=shopFrame(w,g,x,0,z,a),{box}=F
  const fence=(lo,hi)=>{
   const u=(lo+hi)/2,l=hi-lo
   box(u,.59,0,l,1.033,.028,0xa2c9b3,25)
   box(u,.119,.01,l,.129,.172,patina)
   box(u,1.137,.01,l,.068,.121,copper)
   box(u,-.339,0,l,.876,.129,patina)
   box(u,-.723,.077,l,.042,.053,glow,27)
   let n=Math.ceil(l/1.521)
   for(let j=0;j<n;j++)box(lo+j*l/n,.613,.016,.041,1.09,.044,brass)
  }
  if(i===5){fence(0,x-q.x-1.28);fence(x-q.x+1.28,L)}else fence(0,L)
 })
 publicStair(w,g)
 passage(w,g)
}

export function seedCourt(w){
 opening(w)
 plantLibrary(w)
 openHouse(w)
 w.chunk('concourse','温室巷 · 两期接口',g=>{
  gallery(w,g)
  seedRegister(w,g)
  teachingTerrace(w,g)
 },{retail:'SG',mall:true,court:true,dist:143})
 w.chunk('park','种子庭 · 外街',g=>garden(w,g),{retail:'SG',court:true,mall:true,dist:242})
}
