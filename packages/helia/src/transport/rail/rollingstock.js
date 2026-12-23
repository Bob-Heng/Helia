import {V,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt} from '../../core/geo.js'
import {benchRun,saloon} from './carriage.js'
import {grabLoop} from '../../people/animation/strap.js'
const graphite=0x303a40,rubber=0x202b32,metal=0x889b9e,cab=0xc3cfc8,ivory=0xe4e5db,black=0x101b23,light=0xffedb7
export function bogey(g,x){
 g.box(x,.432,0,2.55,.39,2.51,rubber,6)
 for(let s of [-1,1]){
  const z=s*.784
  for(let j of [-1,1]){
   const p=x+j*.826
   for(let [r,d,w,c] of [[.332,0,.194,graphite],[.361,-.118,.054,metal],[.268,.096,.083,rubber],[.103,.262,.431,metal]]){
    g.rod(V(p,.311,z+s*(d-w*.5)),V(p,.311,z+s*(d+w*.5)),r,c,6,14)
   }
   g.box(p,.397,z+s*.571,.311,.291,.147,graphite,6)
   g.rod(V(p,.372,z+s*.61),V(p,.372,z+s*.693),.082,metal,6,10)
  }
  g.box(x,.423,z+s*.42,2.38,.168,.273,0x516263,6)
  for(let j=0;j<7;j++)g.cyl(x,.348+.034*j,z+s*.551,.147,.018,metal,6,9)
 }
}
function drivingCab(g,side,color,regional,metro){
 const reach=regional?3.694:metro?1.199:2.218
 const surface=(u,v,delta=0)=>{
  const a=(u-.5)*pi
  let d=Math.min(1,v*9,(1-v)*13),h=.483+2.637*v,w=1.587-(1-d)**2*.27
  return V(side*(5.906+(reach*(1.175-v*.81)+delta)*cos(a)*(1-.37*(1-d)**2)),h,(w+delta)*sin(a))
 }
 const arc=(y,start=0,end=1,extra=.006)=>samples(28,t=>surface(mix(start,end,t),y,extra))
 for(let [low,high,c,k] of [[0,.093,graphite,6],[.093,.171,color,0],[.171,.281,ivory,0],[.281,.336,black,6],[.336,.825,0x26485b,25],[.825,.876,black,6],[.876,.944,ivory,0],[.944,1,color,6]]){
  g.grid(32,k===25?6:3,(u,v)=>surface(u,mix(low,high,v)),c,k,false,7,1)
 }
 g.grid(32,1,(u,v)=>lerp(surface(u,0),V(side*5.91,.48,1.316*sin((u-.5)*pi)),v),graphite,6)
 g.grid(32,1,(u,v)=>lerp(surface(u,1),V(side*5.91,3.116,1.316*sin((u-.5)*pi)),v),0xd8ded1,0)
 for(let v of [.091,.156,.207,.335,.816,.931])g.tube(arc(v),v===.931?.046:.023,v===.207?light:v===.335?graphite:metal,v===.207?5:6,6)
 for(let u of [.039,.178,.822,.961]){
  g.tube(samples(11,t=>surface(u,mix(.31,.843,t),.012)),.046,black,6,6)
 }
 for(let s of [-1,1]){
  let a=.5+s*.176
  g.tube(samples(11,t=>surface(a+s*(t-.5)*.164,.197+.041*(t*t),.027)),.091,graphite,6,9)
  g.tube(samples(11,t=>surface(a+s*(t-.5)*.141,.197+.043*t*t,.114)),.041,side===1?0xfff2ce:0xff4329,5,7)
  g.rod(surface(a,.343,.026),surface(a-.092*s,.524,.047),.026,black,6,6)
  g.rod(surface(a-.041*s,.469,.043),surface(a-.171*s,.648,.043),.017,black,6,5)
 }
 const x=side*(5.84+reach*.41)
 g.box(x,1.27,0,.785,.341,2.49,graphite,6)
 g.box(x,1.46,0,.714,.077,2.31,metal,6)
 for(let i=-1;i<=1;i++){
  g.box(x,1.528,.593*i,.263,.049,.457,black,6)
  g.box(x,1.553,.593*i,.223,.016,.392,0x8adae4,5)
 }
 g.rod(surface(.5,.079,.137),surface(.5,.079,-.26),.129,black,6,10)
}
function centreDoor(g,x,s,color){
 let z=1.603*s
 for(let j of [-1,1]){
  let a=x+j*.372
  g.box(a,1.599,z,.719,2.244,.053,color,6)
  g.box(a,1.966,z+.036*s,.591,1.27,.026,black,6)
  g.box(a,1.966,z+.054*s,.522,1.208,.023,0x294453,1)
  g.box(a,.71,z+.049*s,.693,.13,.039,cab)
  g.box(a,1.193,z+.046*s,.628,.063,.041,brass,6)
  g.box(a+j*.312,1.119,z+.082*s,.054,.323,.044,metal,6)
 }
 for(let j of [-1,1]){
  g.box(x+.783*j,1.653,z,.091,2.418,.118,black,6)
  g.box(x+.753*j,1.721,z+s*.073,.029,2.113,.032,brushed,6)
 }
 g.box(x,1.615,z+.049*s,.033,2.351,.026,metal,6)
 g.box(x,2.744,z,1.612,.212,.11,cab,6)
 g.box(x,2.753,z+.07*s,.511,.088,.067,0xff964d,5)
 g.box(x,.464,z,1.686,.099,.32,metal,6)
 for(let j of [-1,1])g.box(x,.519,z+s*(.084+j*.047),1.617,.013,.028,rubber,6)
}
const brushed=0xb6bcb6
// The body is a stepped, rolled shell. Underframes, aperture gaskets and saloon furniture
// remain visible through the curved windscreen and the side windows.
export function unit(g,color,nose,tail,key,num,small=false,direction=1){
 const metro=key==='潮汐线列车',rapid=key==='星弦快线',regional=key==='北岸城际线'
 const loop=g.w?.visitor&&key.startsWith('海环线 '),fitted=metro||loop||g.w?.visitor&&rapid

 g.box(0,.573,0,11.81,.293,3.02,metro?0x727d7a:0x5a605f,metro?28:20)
 if(fitted)saloon(g,direction,num,nose,tail,rapid?'N2':loop?'S':'M1')
 g.box(0,.364,0,4.731,.484,2.839,graphite,6)
 if(!key.startsWith('海环线 '))for(let k of [-1,1])bogey(g,k*3.53)
 // A shallow equipment fairing leaves an uninterrupted roofline.
 g.box(0,3.037,0,11.81,.165,2.815,ivory)
 g.box(0,3.151,0,9.27,.14,2.23,color,6)
 for(let j of [-1,1]){
  const x=j*3.34
  g.box(x,3.273,0,2.57,.211,2.088,0xc1c9c5,6)
  g.box(x,3.381,0,2.308,.021,1.876,graphite,6)
  for(let k=-8;k<=8;k++)g.box(x+.121*k,3.416,0,.037,.059,1.94,metal,6)
 }
 for(let s of [-1,1]){
  let z=s*1.575
  const section=[[.364,1.316,graphite,6],[.494,1.57,ivory,0],[.626,1.599,color,0],[.821,1.613,color,0],[1.04,1.614,ivory,0],[1.18,1.612,black,6],[1.229,1.611,black,6],[2.571,1.611,black,6],[2.71,1.583,black,6],[2.816,1.554,color,6],[2.869,1.512,ivory,0],[2.966,1.492,ivory,0],[3.06,1.445,ivory,0],[3.126,1.314,cab,6]]
  for(let i=0;i<section.length-1;i++){
   if(i===6)continue
   let [y,w,c,k]=section[i], [h,d]=section[i+1]
   let panels=((metro||loop)&&s<0||rapid&&s>0)&&i>1&&i<8?[[-5.923,-4.415],[-2.947,2.947],[4.415,5.923]]:[[-5.923,5.923]]
   for(let [l,r] of panels)g.quad(V(l,y,s*w),V(r,y,s*w),V(r,h,s*d),V(l,h,s*d),c,k)
  }
  for(let i of [-1,1]){
   if((metro||loop)&&s===-1){
    let door=3.681*i
    for(let j of [-1,1])g.box(door+.783*j,1.683,-1.598,.091,2.33,.123,black,6)
    g.box(door,2.747,-1.582,1.674,.251,.127,black,6)
    g.box(door,2.781,-1.658,.536,.066,.037,0xffbe65,27)
    g.box(door,.686,-1.559,1.639,.077,.432,brushed,6)
    for(let j of [-1,1])g.box(door,.725,-1.67+j*.047,1.596,.003,.021,rubber,6)
   }else if(rapid&&s===1){
    const door=3.681*i
    for(let j of [-1,1])g.box(door+.783*j,1.672,1.587,.092,2.262,.11,black,6)
    g.box(door,2.754,1.596,1.676,.224,.117,black,6)
    g.box(door,2.759,1.666,.537,.054,.031,0xffb459,27)
    g.box(door,.68,1.64,1.572,.077,.26,brushed,6)
   }else centreDoor(g,3.681*i,s,color)
   if(s===-1)continue
   if(i===1?nose:tail)drivingCab(g,i,color,regional,metro)
   else{
    g.box(5.953*i,1.745,0,.113,2.71,3.062,graphite,6)
    for(let j=0;j<3;j++)g.box(i*(5.93+j*.047),1.77,0,.035,2.453,3.166,rubber,6)
   }
  }
  if(!((metro||loop)&&s<0||rapid&&s>0))g.box(0,1.119,z,11.8,.023,.081,metal,6)
  for(let [l,h,n] of [[-5.9,-4.504,1],[-2.866,2.866,4],[4.504,5.9,1]]){
   let d=(h-l)/n
   for(let j=0;j<n;j++){
    const x=l+d*(j+.5)
    g.box(x,1.91,1.563*s,d-.037,1.39,.031,0x50949e,25)
    for(let k of [-1,1])g.box(x+k*(d-.116)*.5,1.912,1.573*s,.14,1.436,.153,black,6)
    g.box(x,.743,1.612*s,d-.095,.054,.028,brushed,6)
    for(let k of [-1,1])g.box(x,1.899+k*.673,1.578*s,d,.046,.146,rubber,6)
   }
  }
  // Lateral bench, tubular seat rail, illuminated cove and grab loops.
  if(fitted)benchRun(g,s)
  else g.box(0,1.016,s*1.256,5.31,.178,.564,0x476064,28)
  for(let j=-4;j<=4;j++){
   if(fitted)grabLoop(g,j,s)
   else{
    g.box(j*.575,1.297,s*1.487,.532,.526,.106,j===4?0xe8b253:color,28)
    g.box(j*.575,1.131,s*1.266,.537,.083,.444,0x5f8a84,28)
    g.rod(V(j*.58,2.38,s*.721),V(j*.58,2.562,s*.721),.019,metal,6,5)
    g.tube(samples(9,t=>V(j*.58+.097*cos(t*tau),2.291+.095*sin(t*tau),s*.719)),.019,light,0,5,true)
   }
  }
  for(let j of [-1,0,1])g.rod(V(j*2.74,.691,s*.74),V(j*2.74,2.91,s*.74),.042,metal,6,7)
  // End each handrail at its stanchion. A bar across the vestibule
  // would cut the stop labels in two from the opposite door.
  if(fitted)g.rod(V(-2.74,2.562,s*.722),V(2.74,2.562,s*.722),.025,brass,6,12)
  else g.box(0,2.562,s*.722,10.933,.058,.049,brass,6)
  g.box(0,2.916,s*.72,11.413,.062,.122,0xffe6b6,5)
  g.box(0,2.697,s*1.589,2.543,.354,.078,black,6)
  g.way({title:regional?'北岸城际':rapid?'星弦快线':metro?'潮汐线':'海环线',sub:regional?'Northbank Rail':rapid?'Island Shuttle':metro?'Tide Line':'Solar Loop',code:regional?'R':rapid?'N2':metro?'M1':'S',tone:'rail'},0,2.69,s*1.643,1.956,.316,s<0?pi:0,null,false)
  g.sign('~8 '+(regional?'R':rapid?'N2':metro?'M1':'S')+'  0'+(num+1),s*1.629,.913,s*1.631,.558,.135,s<0?pi:0,'#243238','#e1e4dd')
 }
}
