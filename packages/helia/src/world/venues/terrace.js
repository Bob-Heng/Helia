// The South Annex has a public food garden at +28 m. All beds, parapets and
// the vertical core use the actual perimeter of parcel 11.
import {V,P,lerp,rng,polar,samples,tint,pi,tau,sin,cos,min,max,abs,mix,hypot,atan2,clamp} from '../../core/geo.js'
import {sill} from '../../core/carve.js'
import {commerce} from '../layout/sites.js'
import {bounds} from '../../core/polygon.js'
import {shopFrame} from '../commerce/shops.js'
const H=28,iron=0x42544f,stone=0xbdb39b,cedar=0x98613a,brass=0xc4995c,
 dark=0x1c4139,ivory=0xe7e2d3,soil=0x493d2a,blue=0x203f53,signal=0xffda98
function door(g,p,a,top,core){
 let {map,box}=shopFrame(g,p,a)
 if(g.w.visitor){const q=map(0,0,.215);sill(g,q.x,top?H:0,q.z,a,core.x,core.z)}
 box(0,1.588,0,2.927,3.176,.173,iron,6)
 for(let s of [-1,1]){
  box(s*.526,1.262,.101,1.041,2.524,.061,0x909784,6)
  box(s*1.121,1.332,.137,.144,2.664,.128,brass,6)
  box(s*.057,1.26,.138,.012,2.51,.019,0x303732,6)
  box(s*.5,.123,.129,.982,.181,.02,0x5e6155,6)
 }
 box(0,2.594,.123,2.234,.131,.121,brass,6)
 box(0,2.531,.14,2.09,.024,.121,signal,27)
 box(1.309,1.193,.112,.187,.578,.073,0x242820,6)
 let q=map(1.309,1.233,.164)
 g.ball(q.x,q.y,q.z,.041,.041,.041,signal,5,10,6)
 let b=map(0,2.897,.139)
 g.way(top?{code:'G',title:'钟楼百货街',sub:'Clock Tower St',tone:'exit'}:{code:'R',title:'屋顶菜园',sub:'Rooftop garden',tone:'ink'},b.x,b.y,b.z,2.316,.438,a)
 for(let j=0;j<6;j++)for(let k=0;k<3;k++){
  let q=map(1.253+j*.021,1.069+k*.019,.156)
  g.ball(q.x,q.y,q.z,.004,.004,.004,ivory,6,5,3)
 }
}
function access(w,g){
 const entry=w.stalls.find(q=>q.site===11&&q.walk)
 const origin=V(entry.x,0,entry.z)
 const frame=shopFrame(g,origin,entry.a)
 const a=entry.a,bottom=frame.map(0,.016,-5.834),head=frame.map(0,H,-8.711)
 const core=frame.map(0,H,-7.313)
 door(g,bottom,a,false,core)
 // The lift is entered through the rear of the arcade, with a through-door car on top.
 let m=frame.map(0,3.12,.239)
 g.way({code:'R',title:'菜园电梯',sub:'Garden lift',tone:'ink'},m.x,m.y,m.z,1.912,.397,a)
 frame.box(0,3.463,.031,1.52,.37,.104,iron,6)
 frame.box(0,3.296,.191,1.764,.065,.146,iron,6)
 frame.box(0,1.317,-6.014,2.99,2.629,.19,iron,6)
 w.block(0,bottom.x,bottom.z,1.456,.164)
 frame.box(0,H+1.991,-7.312,4.008,3.98,2.767,0x5b6a5b,20)
 frame.box(0,H+3.991,-7.3,4.382,.172,3.25,iron,6)
 for(let j=-1;j<=1;j++)frame.box(j*1.4,H+4.114,-7.3,1.36,.109,3.08,blue,7)
 for(let s of [-1,1])for(let j=0;j<16;j++){
  frame.box(2.016*s,H+1.96,-6-j*.17,.086,3.926,.084,cedar,4)
  frame.box(1.513*s,H+2.165,-8.74,.041,3.63,.072,brass,6)
 }
 frame.box(0,H+3.451,-9.33,4.492,.186,1.882,iron,6)
 frame.box(0,H+3.348,-9.985,3.368,.055,.144,signal,27)
 door(g,head,a-pi,true,core)
 w.block(H,core.x,core.z,2.089,1.625)
 const portal=y=>{
  const ground=y===0
  const p=frame.map(0,y,ground?-3.851:-10.782)
  return {x:p.x,z:p.z,tx:ground?117:118,tz:ground?132:164,eye:1.673}
 }
 w.lifts.push({id:'RG',x:core.x,z:core.z,r:2.72,name:'百货南座',levels:[H,0],portal,directory:[
  {y:H,code:'R',title:'屋顶菜园'},{y:0,code:'G',title:'钟楼百货街 · 瑰影店内'}]})
}
function deck(w,g){
 const s=commerce[11],inset=1.05+sin(4*1.84+s.id)*.67
 const edge=d=>s.pts.map(([x,z])=>[s.x+(x-s.x)*(1-d/s.r),s.z+(z-s.z)*(1-d/s.d)])
 const ring=edge(inset-.68).map(([x,z])=>V(x,H,z))
 w.floors.push({y:H,...bounds(edge(inset-.128))})
 for(let i=0;i<ring.length;i++){
  let a=ring[i],b=ring[(i+1)%ring.length],L=a.distanceTo(b),n=Math.ceil(L/1.76)
  g.tri(V(s.x,H+.015,s.z),P(b,0,.015,0),P(a,0,.015,0),stone,22)
  for(let h of [.638,.81,1.02,1.226])g.rod(P(a,0,h,0),P(b,0,h,0),h<.77?.134:h>1.09?.052:.019,h>1?cedar:iron,h>1.09?4:6,8)
  for(let j=0;j<n;j++){
   let p=lerp(a,b,j/n)
   g.rod(P(p,0,.037,0),P(p,0,1.21,0),.058,iron,6,7)
   if(j%3===1)g.cyl(p.x,H+.913,p.z,.077,.204,signal,27,9)
  }
 }
 // A loop of fine brass strips in the paving connects the lift and the farm.
 for(let k of [0,.126]){
  let line=[V(117.5,H+.021,148.82),V(117.91,H+.021,155.6),V(119.03,H+.021,156.89),V(121.794,H+.021,156.89),V(123.25,H+.021,158.31),V(123.25,H+.021,170.58),V(121.374,H+.021,172.42),V(110,H+.021,172.42),V(108.89,H+.021,170.78),V(108.89,H+.021,155.28),V(110.29,H+.021,154.21),V(117.825,H+.021,154.21)]
  g.strip(line,.036,brass,6,k)
 }
}
function crop(g,k){
 const r=rng(9981+k*213),pal=[0x659638,0x32562a,0x769536,0x377752,0x7b3437]
 // Varieties of leafy greens. Folded blades share a stem with the pale centre vein.
 for(let j=0;j<17;j++){
  const h=r(.19,.31),a=j*2.399,D=.22*(1-.777*j/17),c=tint(pal[k],r(.841,1.24))
  const f=(u,v)=>{
   let l=.092*(.07+.93*sin(pi*v)**.57)*(u-.5)*2,d=v*D
   const y=h*v+.092*sin(pi*v)*(1-v)-.037*abs(u-.5)+.011*sin(v*15+a)*u
   return V(d*cos(a)-l*sin(a),y,d*sin(a)+l*cos(a))
  }
  g.grid(2,5,f,c,9)
  if(!(j%3))g.tube(samples(4,v=>f(.5,v*.83)),.003,0xb8ce72,9,4)
 }
}
function seeds(w){
 for(let k=0;k<5;k++)w.template('菜畦 · '+k,g=>crop(g,k))
 w.template('菜园 · 藤架',g=>{
  for(let x of [-1.31,1.31])for(let s of [-1,1])g.rod(V(x,0,.41*s),V(x,1.663,-.052*s),.031,0xad8c52,4)
  g.rod(V(-1.546,1.484,0),V(1.546,1.484,0),.034,0x945834,4)
  const r=rng(734)
  for(let j=-3;j<=3;j++){
   let x=j*.395
   g.rod(V(x,0,.32),V(x,1.485,0),.008,0xbfa578,4,4)
   let b=V(x,0,.32)
   for(let l=0;l<12;l++){
    let p=V(x+.043*sin(l*1.86),.125*(l+1),.32-.026*l+.04*cos(1.86*l))
    g.rod(b,p,.007,0x4f7b31,9,4);b=p
    let t=l*2.4,leaf=polar(p,r(.153,.234),t,r(-.012,.111))
    for(let s of [-1,1])g.tri(p,leaf,polar(lerp(p,leaf,.5),.074,t+s*pi*.5,.04),tint(0x397337,r(.76,1.53)),9)
    if(r()<.45){
     let q=polar(p,.09,t+pi*.5,-.086)
     g.rod(p,q,.006,0x7c8d42,9,4)
     g.ball(q.x,q.y,q.z,.054,.05,.056,l%3?0xdb4c23:0xe5a526,16,8,5)
    }
   }
  }
 })
 w.template('菜园 · 栽培槽',g=>{
  g.box(0,.402,0,3.328,.722,1.435,0x755032,4)
  g.box(0,.788,0,3.187,.079,1.331,soil,21)
  for(let s of [-1,1]){
   for(let j=0;j<5;j++)g.box(0,.121+.141*j,.72*s,3.353,.132,.054,cedar,4)
   g.box(0,.828,.702*s,3.52,.095,.17,0xac794a,4)
   g.box(s*1.672,.829,0,.156,.095,1.363,0xac794a,4)
   g.box(0,.378,.748*s,3.339,.076,.078,iron,6)
   g.rod(V(-1.568,.848,.264*s),V(1.566,.848,.264*s),.021,iron,6,6)
   for(let j of [-1,0,1]){
    g.box(1.58*j,.393,.765*s,.088,.761,.065,iron,6)
    g.box(1.58*j,.056,0,.197,.112,1.587,iron,6)
   }
  }
  g.box(.937,.699,.777,.152,.127,.024,ivory,0)
  g.box(.947,.706,.793,.056,.047,.018,dark,0)
 })
}
function beds(w){
 let r=rng(9888),idx=0
 function plot(x,z,turn=0,trellis=false){
  w.instance('park','菜园 · 栽培槽',x,H,z,1,turn,{dist:342})
  w.block(H,x,z,turn?.788:1.71,turn?1.71:.788)
  const k=idx++%5
  if(trellis)w.instance('park','菜园 · 藤架',x,H+.842,z,1,turn,{dist:184})
  else for(let j=-3;j<=3;j++)for(let s of [-1,1]){
   const u=.434*j,v=s*.302
   w.instance('park','菜畦 · '+k,x+u*cos(turn)+v*sin(turn),H+.843,z+v*cos(turn)-u*sin(turn),r(.716,1.38),r(0,tau),{dist:164})
  }
 }
 for(let i=0;i<4;i++)for(let x of [112.04,115.904,119.765])plot(x,158.612+i*3.405,0,x===112.04&&i%2===0)
 for(let j=0;j<3;j++)for(let z of [152,164])plot(126.887+j*4.03,j===1?158+(z-158)*.784:z,pi/2,j===1)
 for(let j=0;j<3;j++)plot(111.4+j*3.93,180.73,0,j>0)
}
function trellis(w,g){
 // A line of light scoops, PV on the sunward half and timber lattice to the north.
 for(let j=0;j<5;j++){
  const z=151.14+4.66*j
  const at=(x,u,y=0)=>V(103.1+x,H+4.327+.181*cos(x*.52+.22*j)-.158*u+y,z+u)
  for(let i=-3;i<=3;i++){
   const a=(i-.5)*1.281,b=a+1.256
   for(let k=0;k<2;k++){
    const off=k*1.07-1.247
    g.quad(at(a,off),at(b,off),at(b,off+1.043),at(a,off+1.043),i%3?blue:0x28516b,7)
    for(let s of [a,b])g.rod(at(s,off),at(s,off+1.055),.041,ivory,6)
    for(let t of [off,off+1.056])g.rod(at(a,t),at(b,t),.039,ivory,6)
    for(let u=1;u<=4;u++)g.rod(at(mix(a,b,u/5),off,.006),at(mix(a,b,u/5),off+1.033,.006),.0067,0x949a94,6,4)
   }
   for(let k of [-2.21,-1.87,-1.52,1.049,1.34,1.642,1.957,2.245])
    g.rod(at(a,k),at(b+.029,k),.088,cedar,4,5)
   for(let u of [a,b])g.rod(at(u,-2.306,-.083),at(u,2.332,-.083),.108,ivory,6)
  }
  for(let t of [-2.13,1.963]){
   g.tube(samples(23,u=>at(u*9-4.51,t,-.209)),.137,ivory,6,9)
   g.tube(samples(23,u=>at(u*8.88-4.44,t,-.36)),.039,signal,27)
  }
  for(let side of [-1,1]){
   let x=3.217*side,f=V(x+103.1,H,z)
   g.cyl(f.x,H+1.645,z,.169,3.271,cedar,4,12,.134)
   g.cyl(f.x,H+.168,z,.246,.281,iron,6,12)
   g.cyl(f.x,H+2.736,z,.192,.22,brass,6,12)
   for(let t of [-2.13,1.963])g.rod(P(f,0,2.744,0),at(x,t,-.143),.116,cedar,4,9,.084)
   w.block(H,x+103.1,z,.244)
  }
  let f=at(-4.48,2.276,-.083)
  g.tube(samples(21,u=>at(9*u-4.48,2.277,-.052)),.137,iron,6,9)
  g.rod(f,V(f.x,H+.22,f.z),.066,iron,6,8)
  if(j===1||j===3){
   g.cyl(f.x+.69,H+.973,f.z,.672,1.856,0x517267,6,26)
   g.box(f.x+.687,H+.066,f.z,1.495,.121,1.58,stone,13)
   for(let h of [.324,1.594,1.839])g.ring(f.x+.69,H+h,f.z,.672,.033,0x90765c,6,24)
   g.rod(P(f,0,-1.684,0),V(f.x+.685,H+1.87,f.z),.065,iron,6)
   w.block(H,f.x+.691,f.z,.767)
  }
 }
 for(let z of [153.138,157.329,161.55,165.927,170.31]){
  g.box(103.14,H+.523,z,3.611,.143,.55,cedar,4)
  g.box(103.14,H+.522,z+2.197,3.611,.143,.55,cedar,4)
  for(let j of [-1,1]){
   const X=103.13+j*1.311
   for(let u of [-.06,2.22]){
    g.box(X,H+.254,z+u,.117,.52,.472,iron,6)
    g.rod(V(X,H+.19,z+u),V(X,H+.789,z+1.024),.062,iron,6)
   }
  }
  for(let j=-3;j<=3;j++)g.box(103.129,H+.876,z+1.093+j*.176,3.947,.123,.163,cedar,4)
  w.block(H,103.125,z+1.093,2.01,1.367)
  if(z===157.329||z===165.927){
   w.instance('park','外摆 · 香草',103.07,H+.952,z+1.122,.437,.8,{dist:90,show:true})
  }
 }
 ;(w.visits??=[]).push(({idle})=>{
  for(let [x,z,side] of [[102.46,153.13,1],[103.13,155.334,-1],[103.981,155.334,-1],[104,165.915,1],[103.41,168.132,-1]]){
   idle(x,z,H,side===1?0:pi,'cafe',{scale:.977,h:.062},false)
  }
 })
}
function conservatory(w,g){
 // The end doors stay clear. The centre aisle connects both rack banks.
 const p=(x,h,z)=>V(130.788+x,H+h,158+z)
 for(let s of [-1,1]){
  for(let j=-4;j<=4;j++){
   let a=p(5.083*s,.038,2.105*j),b=P(a,0,3.266,0),c=p(0,4.753,j*2.105)
   g.rod(a,b,.077,iron,6)
   g.rod(b,c,.09,ivory,6)
   g.rod(P(b,0,-.612,0),lerp(b,c,.37),.047,iron,6)
  }
  for(let y of [.27,1.092,3.291])g.rod(p(5.083*s,y,-8.43),p(5.083*s,y,8.43),.066,ivory,6)
  for(let j=0;j<6;j++){
   let f=j/6
   g.rod(p(5.083*s*f,4.751-1.478*f,-8.438),p(5.083*s*f,4.751-1.478*f,8.438),.057,iron,6)
  }
  for(let j=0;j<4;j++){
   let z=-7.324+j*4.213
   g.box(130.788+5.082*s,H+.184,158+z,.17,.359,2.128,stone,13)
   g.box(130.788+5.082*s,H+2.763,158+z,.154,.857,2.128,dark,6)
  }
  for(let z of [-8.404,8.404]){
   for(let x of [1.637,3.42])g.rod(p(x*s,.129,z),p(x*s,4.775-.291*x,z),.094,iron,6)
   g.rod(p(0,2.794,z),p(5.07*s,2.794,z),.093,iron,6)
   w.block(H,130.788+s*3.364,158+z,1.769,.086)
  }
  w.block(H,130.788+s*5.083,158,.089,8.466)
 }
 w.chunk('park','南座 · 育苗房玻璃',b=>{
  for(let s of [-1,1]){
   b.quad(p(5.084*s,.25,-8.45),p(5.084*s,.25,8.45),p(5.084*s,3.293,8.45),p(5.084*s,3.293,-8.45),0xb7dad3,25)
   b.quad(p(5.084*s,3.293,-8.45),p(5.084*s,3.293,8.45),p(0,4.782,8.45),p(0,4.782,-8.45),0x92bdbe,25)
   for(let z of [-8.404,8.404]){
    b.quad(p(1.635*s,.039,z),p(5.08*s,.039,z),p(5.08*s,3.293,z),p(1.635*s,4.293,z),0x98cecb,25)
    b.quad(p(0,2.791,z),p(1.635*s,2.791,z),p(1.635*s,4.286,z),p(0,4.751,z),0x9eb7ac,25)
   }
  }
 },{mat:'pane',dist:339})
}
function rest(w,g){
 // Service station with tools, a tap and timber cabinets outside the glasshouse.
 const x=131.65,z=146.472
 g.box(x,H+.46,z,5.491,.898,1.268,iron,6)
 for(let j=0;j<14;j++)g.box(x-2.531+j*.39,H+.492,z+.646,.361,.777,.063,cedar,4)
 g.box(x,H+.954,z,5.711,.131,1.395,ivory,23)
 g.box(x,H+1.027,z,1.417,.033,.738,iron,6)
 g.tube([V(x,H+1.055,z-.502),V(x,H+1.526,z-.502),V(x,H+1.526,z-.079),V(x,H+1.364,z-.079)],.033,brass,6,8)
 for(let i=-4;i<=4;i++)if(abs(i)>1){
  let t=x+.55*i
  g.cyl(t,H+1.196,z,.151,.366,0x955532,13,14,.219)
  g.cyl(t,H+1.378,z,.179,.027,soil,21,16)
  w.instance('park','菜畦 · '+(i+4)%5,t,H+1.393,z,.832,i,{dist:101})
 }
 w.block(H,x,z,2.857,.702)
 for(let [x,z] of [[100,144],[126,143],[131.5,171.783],[125.652,178.77],[101.81,178.3]]){
  g.cyl(x,H+.48,z,1.574,.884,stone,13,37,1.617)
  g.cyl(x,H+.921,z,1.516,.037,soil,21,37)
  g.ring(x,H+.684,z,1.578,.126,cedar,4,36)
  w.block(H,x,z,1.719)
  w.instance('park',x>128?'palm':'tree2',x,H+.938,z,.646,x,{dist:481,show:true})
  for(let j=0;j<6;j++){
   let t=polar(V(x,H+.934,z),1.073,j*pi/3)
   w.instance('park','flowers',t.x,t.y,t.z,.349,-j*pi/3+pi*.5,{dist:219,show:true})
  }
 }
 for(let [x,z,a] of [[107.51,142.976,pi],[113.21,142.976,pi],[123,143.276,pi],[120.61,184.02,0],[103.01,181.612,0]]){
  w.instance('park','bench',x,H+.017,z,.953,a,{dist:169})
  w.block(H,x,z,1.442,.42)
 }
 w.visits.push(({run,idle})=>{
  run([[109,151.19],[108.949,173.987],[122.848,174.1],[123.272,157.691],[120.804,155.978],[109.17,155.66],[109,151.19]],H,9,1.09)
  run([[128.96,151],[129,165.02]],H,3,1.22)
  for(let [x,z,a] of [[117.21,160.184,pi],[118.27,160.63,0],[113.96,166.797,1.14],[132.76,156.66,0],[132.426,147.882,pi],[111,179.481,0],[107.56,141.524,pi],[122.52,171.84,-1.29]])idle(x,z,H,a,'shop')
 })
}
export function allotment(w){
 seeds(w)
 w.chunk('park','百货南座 · 四季菜园',g=>{
  deck(w,g);access(w,g);beds(w);trellis(w,g);conservatory(w,g);rest(w,g)
 },{dist:465})
}
