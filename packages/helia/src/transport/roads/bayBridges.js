// Span axes, section heights and the vehicle graph all use the same
// survey. Details are grouped into short draws so a distant span can
// keep its silhouette without loading every railing and light.
import {pi,sin,min,mix,atan2,samples} from '../../core/geo.js'
import {roadLevel} from './corridors.js'
import {arrow} from './roads.js'

const stone=0xd4cfbd,slate=0x344a50,dark=0x273f42,opal=0xffefd3,ochre=0xeabc66,reed=0x428476,ivory=0xe3e7d9
const paint=0xf6f3db
const tones={
 truss:[0xb85639,0x753b32,0xdec498,0x515758],
 petal:[0x309d96,0x216562,0xd7d8c8,0x445659],
 harp:[0xece6d8,0x477476,0xe2bc79,0x4a5759]
}
function platform(w,l,start,finish){
 const len=finish-start,steps=Math.ceil(len/1.18),h=l.width/2,L=l.length
 const [c,base,bronze,tar]=tones[l.coast]
 const box=(g,d,r,x,y,z,width,dy,depth,color,k=6)=>{
  const {t}=l.frame(d),p=l.at(d,r+x,y)
  g.box(p.x+t.x*z,p.y,p.z+t.z*z,width,dy,depth,color,k,atan2(t.z,t.x))
 }
 function section(g,v,y,V,Y,col,k=6){
  g.grid(1,steps,(u,q)=>{
   const d=mix(start,finish,q)
   return l.at(d,u?V:v,u?Y:y)
  },col,k)
 }
 w.chunk('park',l.name+' · 车行面',g=>{
  section(g,-h,0,h,0,tar,8)
  section(g,-h-2.99,-.413,h+2.99,-.413,base,20)
  section(g,-h+.3,-1.11,h-.3,-1.11,slate,20)
  for(let s of [-1,1]){
   const r=s*h
   const strip=(a,y,b,Y,col,k)=>section(g,r+s*a,y,r+s*b,Y,col,k)
   strip(-.28,.015,-.153,.015,paint,0)
   section(g,s*.073,.015,s*.196,.015,ochre,0)
   // Chamfered box girder, separate fascia and two public footways.
   strip(-.3,-1.11,1.944,-.407,base,20)
   strip(0,-.417,0,.207,ivory,20)
   strip(0,.207,.34,.207,stone,20)
   strip(.34,.207,.34,.091,base,20)
   strip(.34,.091,2.652,.091,bronze,l.coast==='truss'?4:22)
   strip(2.652,.091,2.652,.243,slate,20)
   strip(2.652,.243,2.99,.243,base,6)
   strip(2.99,.243,2.99,-.411,c)
   strip(3.006,-.312,3.006,-.246,opal,5)
   strip(2.411,.099,2.535,.099,stone,13)
   strip(.626,.102,.747,.102,ochre,13)
   strip(2.784,1.139,2.784,1.237,slate)
   strip(2.71,1.237,2.859,1.237,bronze)
   strip(2.71,1.131,2.71,1.211,bronze)
   strip(2.705,1.067,2.705,1.099,opal,27)
  }
  for(let d=32;d<L-28;d+=56)if(d>=start&&d<finish){
   for(let s of [-1,1])arrow(g,l.at(d,h*s/2),l.at(d+s,h*s/2),1.026)
  }
 },{street:true,roadbed:'arterial',coast:l.id})
 w.chunk('park',l.name+' · 栏板与排水槽',g=>{
  for(let s of [-1,1]){
   const k=s*(h+2.792)
   for(let y of [.423,.618,.81,1.005])section(g,k,y,k,y+.037,base)
   for(let y of [.357,.591])section(g,s*(h+.157),y,s*(h+.157),y+.087,slate)
   const n=Math.ceil(len/2.26)
   for(let j=0;j<=n;j++){
    if(j===n&&finish<L-l.b.cut-.01)continue
    let d=mix(start,finish,j/n)
    const b=(v,y,w,q,color)=>box(g,d,s*h,s*v,y,0,w,q,.085,color)
    b(2.782,.682,.078,1.044,base)
    b(.172,.398,.091,.42,slate)
    if(j%3===1){
     b(.087,.453,.164,.053,ochre)
     box(g,d,s*h,-s*.052,.014,0,.614,.018,.144,dark)
    }
    if(j%5===3)box(g,d,s*h,s*1.482,.098,0,.021,.01,2.193,0x817964,13)
   }
  }
 },{street:true,dist:169,coastDetail:true})
}
// Each pylon or blade sits outside the walking envelope. The catamarans
// run under the eastern clear span, between stations 1081 and 1209.
const piers={
 truss:[32,75,222,263,289],
 petal:[23,70],
 harp:[37,76,122,168,214,264,319,376,439,501,556,691,746,803,861,918,973,1029,1081,1209,1250,1281]
}
function supports(g,l){
 const [c,base]=tones[l.coast],L=l.length,h=l.width/2
 for(let d of piers[l.coast]){
  const {t}=l.frame(d),a=atan2(t.z,t.x),p=l.at(d),y=p.y
  const pedestal=(v,y,b,m,r,col,k=20)=>{
   let p=l.at(d,v)
   g.box(p.x,y,p.z,b,m,r,col,k,a)
  }
  const capital=y-1.12,sole=-3.4
  pedestal(0,capital-.24,1.982,.501,10.63,stone)
  pedestal(0,capital-.647,1.934,.329,8.16,slate)
  const wet=y>2.141
  if(wet){
   pedestal(0,-1.632,4.19,1.73,8.483,slate)
   for(let s of [-1,1]){
    const q=l.at(d,s*4.188)
    g.cyl(q.x,-1.634,q.z,2.091,1.731,slate,20,13)
    g.cyl(q.x,-.884,q.z,2.116,.156,ochre,6,13)
    g.cyl(q.x,-.743,q.z,1.81,.21,stone,20,13)
   }
  }
  for(let s of [-1,1]){
   const point=(v,e)=>l.at(d,s*v,e-y)
   const field=point(1.88,sole)
   g.rod(field,point(2.551,capital-.33),1.076,stone,20,11,.826)
   if(y>3.2){
    g.rod(point(2.12,capital-min(y-1,5.72)),point(4.611,capital-.35),.86,stone,20,10,.56)
    g.rod(point(1.07,-.7),point(1.976,capital-.59),.113,base,6,6)
    g.rod(point(4.675,capital-.363),point(3.211,capital-1.334),.112,opal,5,6)
   }
  }
 }
 // Transverse ribs and bearings remain visible from the harbour.
 for(let d=l.a.cut+4;d<L-l.b.cut-1;d+=8.421){
  for(let s of [-1,1])g.rod(l.at(d,s*2.967,-1.066),l.at(d,s*(h+2.86),-.361),.142,base,6,5,.096)
 }
}
function saltArch(g,l){
 const [red,steel]=tones[l.coast]
 const arc=(t,s,drop=0)=>{
  const d=75+147*t,h=26.54*Math.pow(sin(pi*t),.907)
  return l.at(d,s*(7.82+.71*sin(pi*t)),.02+h-drop)
 }
 for(let s of [-1,1]){
  const route=samples(72,t=>arc(t,s))
  g.tube(route,.587,red,6,9)
  g.tube(samples(72,t=>arc(t,s,1.24)),.24,steel,6,7)
  g.tube(samples(72,t=>arc(t,s,-.495)),.099,ochre,6,6)
  for(let j=1;j<24;j++){
   const p=arc(j/24,s,1.18),q=arc((j+1)/24,s)
   g.rod(p,q,.112,red,6,6)
   g.rod(p,arc(j/24,s),.133,red,6,6)
   g.rod(p,l.at(75+147*j/24,s*7.128,.105),.064,slate,6,5)
   if(j%3===0&&j<=21){
    if(s>0)g.rod(arc(j/24,s),arc(j/24,-s),.17,red,6,6)
    if(j<21)g.rod(arc(j/24,s),arc((j+3)/24,-s),.071,steel,6,5)
   }
  }
  for(let d of [75,222])g.rod(l.at(d,s*7.81,.24),l.at(d,s*4.24,-1.368),.657,red,6,8)
 }
}
// Two layers of louvres open towards the exhibition halls.
function petal(g,l){
 const [c,base]=tones.petal
 for(let s of [-1,1]){
  function crown(u,t,h=0){
   let f=sin(u*pi),d=mix(19,l.length-19,u)
   return l.at(d,s*(7.235-(1.96+1.71*f)*t),2.85+(2.07+1.096*t)*f+1.026*t+h)
  }
  for(let t of [0,.506,1])g.tube(samples(44,u=>crown(u,t)),.151,t===1?ivory:base,6,8)
  for(let j=0;j<18;j++){
   let t=j/17,d=mix(19,l.length-19,t)
   g.rod(l.at(d,s*7.028,.134),crown(t,0),.127,c,6,6,.084)
   if(j===17)continue
   for(let v of [0,1]){
    let a=.516*v,b=a+.484
    for(let q=0;q<3;q++)g.grid(2,1,(u,w)=>crown(t+(q+.08+.8*w)/51,mix(a,b,u),.087+.123*w),j%4===1?0x426d70:0x244056,7)
   }
   g.rod(crown(t,0),crown(t,1),.081,ivory,6,6)
   if(j%3===1)g.rod(crown(t,.056,-.153),crown(t,.93,-.153),.042,opal,27,5)
  }
 }
}
function cableFans(g,l){
 const base=tones.harp[1]
 // Independent pairs on the two clear spans keep the skyline open between them.
 for(let [first,last,height] of [[556,691,43.6],[1081,1209,28.8]]){
  for(let j of [0,1]){
   const d=j?last:first,sgn=j?-1:1
   const reach=(last-first)*.48
   for(let side of [-1,1]){
    const high=(t,v=0)=>l.at(d+sgn*t*(first===556?5.44:2.42),side*(7.99+t*1.212+v),t*height-.93)
    const foot=high(0),cap=high(1)
    g.rod(foot,l.at(d,side*3.67,-1.68),1.014,base,20,9,1.171)
    g.rod(foot,cap,.961,ivory,6,11,.368)
    g.rod(high(.025,-.926),high(.992,-.346),.091,base,6,7,.047)
    g.rod(high(.089,.82),high(.979,.347),.092,ochre,6,7,.067)
    g.rod(cap,high(1.025),.352,base,6,9,.178)
    const tip=high(1.032)
    g.ball(tip.x,tip.y,tip.z,.2,.26,.2,0xff9360,5,8,5)
    for(let k=1;k<=10;k++){
     const f=k/10,start=high(.397+.571*f)
     for(let q of [1,-1]){
      const a=d+q*sgn*(6+f*(q===1?reach-6:41))
      const r=l.at(a,side*7.762,.373)
      g.rod(start,r,.076,k%3===0?base:ivory,6,6)
      g.rod(r,l.at(a,side*7.124,.03),.182,base,6,7)
      g.rod(r,r.clone().lerp(start,.047),.118,ochre,6,6)
     }
    }
   }
  }
 }
}
// Passenger-facing names at the head of each span. The same destination
// appears on approach fingers at the side streets and on the map.
function bridgeSigns(g,l){
 const L=l.length,h=l.width*.5
 const style=l.coast==='truss'?'bronze':'ink'
 for(let s of [1,-1]){
  const d=s>0?21.63:L-21.63,k=s>0?1:0
  const {t}=l.frame(d)
  const width=4.211,angle=atan2(s*t.x,-s*t.z)
  const fixed=(v,y)=>l.at(d,s*v,y)
  const mount=fixed(h+2.902,.215),arm=fixed(h+2.902,5.941),stop=fixed(.081,5.941)
  g.rod(mount,arm,.131,slate,6,9,.081)
  g.rod(arm,stop,.109,slate,6,7,.071)
  g.rod(fixed(h+2.86,4.74),fixed(h+.97,5.941),.067,slate,6,6)
  for(let r of [-1,1]){
   const x=h/2+r*1.397
   g.rod(fixed(x,5.523),fixed(x,5.946),.037,slate,6,6)
  }
  let y=fixed(h/2,5.012)
  const title=l.name+'  '+l.ends[k]
  g.way({title,dir:'up',sub:l.en,tone:style},y.x,y.y,y.z,width,1.041,angle)
  g.rod(fixed(.134,4.46),fixed(h-.14,4.46),.046,opal,27,6)
 }
}
// Only incoming approaches from which the turn is possible receive a
// sign. Read the movement from the same edge used by a driver or shuttle.
function directions(w,g,l){
 for(const [j,b] of [l.a,l.b].entries())for(const a of b.joint.arms){
  if(a===b||!a.in||a.leg.portal)continue
  const entry=a.in.edges.find(e=>e.b===b.out)
  if(!entry)continue
  const open=a.leg.length-a.leg.a.cut-a.leg.b.cut
  const d=a.cut+min(21.6,open*.41)
  const right=a.half,side=right+.143
  const at=(x,y)=>a.at(d,-x,y)
  const t=a.at(d-1).sub(a.at(d+1)).normalize()
  const dir=entry.kind==='直行'?'up':entry.kind==='左转'?'left':'right'
  const pos=at(right*.5,4.983),mount=at(side,.051),top=at(side,5.667)
  const face={title:l.ends[1-j]+'  '+l.name,sub:l.en,dir,tone:'road'}
  g.rod(mount,top,.098,slate,6,9,.068)
  g.rod(mount,at(side,.493),.149,baseFor(l),6,9)
  g.rod(top,at(-.118,5.667),.078,slate,6,7)
  g.rod(at(side,4.498),at(side-1.228,5.667),.051,slate,6,7)
  for(let i of [-1,1]){
   const x=right*.5+i*1.109
   g.rod(at(x,5.292),at(x,5.684),.023,slate,6,6)
  }
  g.way(face,pos.x,pos.y,pos.z,3.674,.906,atan2(t.x,-t.z))
  w.block(0,mount.x,mount.z,.152)
  ;(w.bridgeSigns??=[]).push({id:l.id,from:a.leg.id,p:pos,heading:t,board:face,d})
 }
}
function lamps(g,l){
 const h=l.width/2
 for(let s of [-1,1]){
  const a=29.88,L=l.length,N=Math.ceil((L-2*a)/30)
  for(let j=0;j<=N;j++){
   const d=mix(a,L-a,j/N)
   if(l.coast==='petal'||piers[l.coast].some(p=>Math.abs(p-d)<3.5))continue
   const at=(v,h1,q=0)=>l.at(d+q,s*(h+v),h1)
   g.rod(at(2.86,.12),at(2.962,6.648),.107,slate,6,7,.058)
   g.rod(at(2.932,5.769),at(1.636,6.491),.072,baseFor(l),6,6,.041)
   g.rod(at(3.04,6.492),at(-.432,6.492),.071,baseFor(l),6,6)
   g.rod(at(.479,6.412),at(-.447,6.412),.076,opal,27,6)
   g.quad(at(2.904,6.61,-.536),at(2.904,6.61,.536),at(1.072,6.795,.536),at(1.072,6.795,-.536),0x29475b,7)
   g.rod(at(2.848,2.24),at(2.892,2.734),.105,ochre,6,7)
  }
 }
}
const baseFor=l=>tones[l.coast][1]
export function bayBridge(w,l){
 const first=l.a.cut,last=l.length-l.b.cut,N=Math.ceil((last-first)/97)
 for(let j=0;j<N;j++)platform(w,l,mix(first,last,j/N),mix(first,last,(j+1)/N))
 w.chunk('park',l.name+' · 桥墩与主跨',g=>{
  supports(g,l)
  if(l.coast==='truss')saltArch(g,l)
  if(l.coast==='petal')petal(g,l)
  if(l.coast==='harp')cableFans(g,l)
 },{coastFrame:l.id})
 w.chunk('park',l.name+' · 桥头与灯带',g=>{
  lamps(g,l)
  bridgeSigns(g,l)
  directions(w,g,l)
 },{street:true,dist:352,coastDetail:true})
 const route=l.samples(first,last,1.164)
 for(let p of route)p.y-=roadLevel
 let p=route[Math.floor(route.length/2)]
 w.slopes.push({name:l.name,road:true,span:l.id,route,rail:l.width/2+.172,half:l.width/2+2.421,box:{x:p.x,z:p.z,d:l.length*.56+7}})
}
