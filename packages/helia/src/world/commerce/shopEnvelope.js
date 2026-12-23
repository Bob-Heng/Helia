import {slot} from '../../core/carve.js'
import {V,P,pi,tau,sin,cos,abs,min,max,round,clamp,mix,atan2,hypot,samples,sqrt,rng} from '../../core/geo.js'
import {polyBlock,perimeter} from '../../core/polygon.js'
import {prism,ink} from '../layout/mallPlan.js'
import {forEdge,shopFrame,slab,roundRect,bead,glazedEdge,cream,brass,pale,glow,oak,black,chalk,plum,soda,melon,inkBlue,peach} from './retailKit.js'

const moss=0x24574e, sea=0x316f71, satin=0xc9a36a, ivory=0xf0ead8, rose=0xcb7968
const front=(title,sub,code)=>({title,sub,code,tone:'exit',dir:'up'})
function entries({p,y}){
 const W=p===prism
 if(y===-9.5)return [['N',-108.42,2.634]]
 if(y===-5)return W?[['N',-114.32,8.89],['S',-190.41,6.611],['S',-151,9.882],['S',-114.12,9.224]]:
  [['S',216,9.335],['N',234.394,6.204]]
 if(y===18)return W?[['N',-126.5,4.61],['S',-126.5,4.61]]:[['S',216,5.655]]
 if(y!==0)return []
 return W?[['N',-134.7,8.584],['N',-181.626,5.998],['S',-147.3,13.843],['S',-174.6,5.88],['S',-110.56,7.914],
  ['W',-5.45,15.56],['W',-25.17,5.1],['E',-4.35,14.371],['E',-29.63,4.916]]:
  [['N',220,8.01],['N',242.99,5.886],['W',3.21,5.67],['E',28.604,9.88],['S',216.55,6.41],['S',233,8.66]]
}
function wall(w,g,t,a,x,z,length){
 const {p,y,H,top}=t
 const W=p===prism,deep=y<0,T=W?brass:inkBlue,S=W?moss:plum,bright=W?glow:soda
 const {p:pt,box,block}=shopFrame(w,g,x,y,z,a),l=length,h=deep?H-.352:H-.083
 if(l<.021)return
 if(deep||y===0||y===18)block(l*.5,.048,l+.028,.173)
 if(deep){
  box(l/2,h*.5,.013,l+.006,h+.041,.216,0xd7cfbb,W?23:13)
  box(l/2,.183,.154,l,.316,.131,S)
  box(l/2,h-.352,.183,l,.071,.173,bright,27)
  const n=Math.ceil(l/(W?1.626:1.025))
  for(let i=0;i<n;i++){
   box((i+.5)*l/n,h/2,.14,l/n-.052,h-.876,.048,W?0xd6b184:i%2?0x303148:inkBlue,W?4:6)
   if(i%4===1)box((i+.032)*l/n,1.682,.194,.032,2.529,.047,bright,27)
  }
 }else{
  const n=max(1,round(l/1.774))
  g.quad(pt(0,.026,.049),pt(l,.026,.049),pt(l,h,.049),pt(0,h,.049),W?0x88b5b7:0x818bb7,25)
  if(H>8){
   for(let j=1;j<4;j++)box(l/2,H*j/4,.019,l,.097,.122,T)
  }
  for(let i=0;i<n;i++){
   const u=i*l/n
   box(u,h*.5,.037,.079,h,.191,T)
   if(l/n>1.377)box(u,h*.462,.147,.023,h*.912,.038,W?0x9c8465:0xb6b2c1)
  }
  for(let [y0,d] of [[.119,.121],[h-.53,.333],[h-.792,.058],[h-.114,.197]])box(l/2,y0,.032,l,d,.154,T)
  if(y===0||y===18)box(l/2,.978,.091,l,.052,.026,W?0xb5ae86:0x779fb1)
 }
}
function facade(w,g,t){
 const {p,y,H}=t,hi=p===prism,gate=entries(t)
 const openings=hi?[-194,-94,-43.5,10]:[210,250,-3,40]
 forEdge(t.edge,([x,z],[X,Z],l,a)=>{
  let at=x===X&&x===openings[0]?'W':x===X&&x===openings[1]?'E':z===Z&&z===openings[2]?'N':z===Z&&z===openings[3]?'S':''
  const axis=x===X?z:x,dir=x===X?Math.sign(Z-z):Math.sign(X-x)
  const voids=gate.filter(v=>v[0]===at).map(([,pos,d])=>[(pos-axis)*dir-d*.5,(pos-axis)*dir+d*.5]).sort((a,b)=>a[0]-b[0])
  const f=shopFrame(w,g,x,y,z,a)
  const segment=(s,e)=>{
   const q=f.p(s,0,0)
   if(e>s+.01)wall(w,g,t,a,q.x,q.z,e-s)
  }
  let u=0
  for(let [A,B] of voids){
   if(B<=0||A>=l)continue
   A=max(A,0);B=min(B,l)
   segment(u,A)
   const c=(A+B)*.5,D=B-A,clr=hi?moss:inkBlue,bright=hi?glow:soda
   const opening=y<0?min(3.33,H-.521):y===0?3.942:3.624
   const {box,block,sign}=f
   if(D>1.58){
    for(let s of [-1,1]){
     const d=c+s*(D*.5+.006)
     box(d,opening*.5,0,.164,opening,.536,clr)
     box(d,opening*.5,.295,.047,opening,.046,bright,27)
     box(d,opening*.5,-.29,.047,opening,.046,bright,27)
     block(d,0,.182,.481)
    }
    box(c,(opening+H-.11)*.5,0,D+.144,H-opening-.087,.716,clr)
    box(c,opening-.036,0,D+.107,.072,.582,bright,27)
    if(!hi&&y===-5&&at==='N'){
     // Small enamel sprigs inlaid into the early shop fascia, leaving
     // the long view of the suspended direction sign unbroken.
     const h=opening+.626
     for(let j=-5;j<=5;j++){
      const u=c+j*.495,hand=j%2?1:-1
      for(let d of [-1,1]){
       const root=f.p(u,h-.189,.383)
       g.grid(8,3,(s,t)=>{
        const b=(t-.5)*sin(pi*s),e=hand*d<0?.968:.799
        return f.p(u+d*(s*.221+b*.127)*e,h-.189+(.405*s-.111*b)*e,.383+.023*sin(t*pi)*sin(s*pi))
       },hand===1?0x7ebaab:0xd7ba82,6)
       g.rod(root,f.p(u+d*.19,h+.133,.414),.009,satin,6,4)
      }
     }
     box(c,h-.279,.377,D-.35,.029,.049,moss)
    }
    if(y===0&&D>3.676){
     const label=hi?'~0 折  光  湾|PRISM   BAY':'~7 漫潮社|INK  TIDE'
     sign(label,c,4.335,-.371,min(4.35,D-.144),.707,'#fff7dd',hi?'#204840':'#27293e',true)
     box(c,4.784,-1.006,D+.412,.157,2.76,hi?satin:plum)
     for(let i=1;i<D/.498;i++)box(A+i*.498,4.732,-1.379,.081,.193,1.966,hi?oak:0x453e60,hi?4:6)
    }
   }
   u=B
  }
  segment(u,l)
 })
}
// Raised edge of the envelope. Soft triangular folds open around the
// southern terraces. The ribbon deepens on the afternoon side of the bay.
function ribbon(w,g,t,prev){
 const {edge,y,i}=t
 const points=[]
 forEdge(edge,([x,z],[X,Z],l,a)=>{
  const n=Math.ceil(l/1.492)
  for(let j=0;j<n;j++)points.push([mix(x,X,j/n),mix(z,Z,j/n)])
 })
 const count=points.length
 const rings=[]
 for(let j=0;j<count;j++){
  const [x,z]=points[j],back=points[(j+count-1)%count],next=points[(j+1)%count]
  const a=atan2(next[1]-back[1],next[0]-back[0])
  const r=atan2((z+16.75)*1.98,x+144)
  const sway=cos(r*3+i*.791),open=sin(r*4-i*.636),crest=.5+.5*sin(2*r-.891*i)
  const thickness=.95+.57*crest,proj=1.174+.77*crest+.671*open
  const vy=y-.195-.297*open+.211*sway
  const shape=(d,h)=>V(x+sin(a)*d,vy+h,z-cos(a)*d)
  rings.push([shape(.006,-thickness*.266),shape(proj,-thickness*.538),shape(proj+.383,-.101),
   shape(proj+.329,.117),shape(proj*.941,.368),shape(.053,thickness*.218),shape(proj+.392,-.152),shape(proj+.317,.164)])
  if(j%2===0&&y<31.5){
   const p=shape(.267,.084),o=shape(.271,.227+(prev?.H||4.5)*.661)
   g.rod(p,o,.066,satin,6,6,.036)
  }
 }
 const strip=(a,b,c,k=6)=>g.grid(count,1,(u,v,j)=>rings[j%count][v?b:a],c,k,true)
 strip(0,1,oak,4);strip(1,2,ivory,13);strip(2,3,0xece1c8,13);strip(3,4,0xcdb77e)
 strip(4,5,0x667b57,9);strip(2,6,glow,27);strip(3,7,satin)
 for(let j=0;j<count;j++){
  const [p,b,c,d,e,f]=rings[j]
  if(j%4===0)g.rod(b,c,.021,brass,6,4)
  if(j%7===0&&f.distanceTo(e)>1.365&&abs(y-18)>.1){
   let a=e.clone().lerp(f,.47)
   w.instance('park','shrub',a.x,a.y,a.z,.742+.171*cos(j),j,{dist:109,retail:'PB'})
  }
 }
}

// Folded ceramic fins give the smaller hall a vertical rhythm. Leave the
// restaurant corner unobstructed where the coast line crosses the skyline.
function fins(g,t){
 const {y,i,H}=t
 forEdge(t.edge,([x,z],[X,Z],l,a)=>{
  const f=shopFrame(g.w,g,x,y,z,a)
  f.box(l/2,.124,-.211,l+.037,.324,.654,inkBlue)
  f.box(l/2,.037,-.537,l+.036,.041,.038,i%2?soda:peach,27)
  f.box(l/2,H-.537,-.173,l+.031,.226,.512,0xb4b7c3)
  const M=Math.ceil(l/1.388)
  for(let j=0;j<M;j++){
   const u=(j+.5)*l/M,d=l/M
   const p=f.p(u,0,0),east=p.x>247.42,south=p.z>38.1
   if(y===18&&south&&abs(p.x-216)<3.86||i===3&&east)continue
   const h=H-.744,tilt=sin(.309*p.x+.214*p.z+i*1.3)
   const G=y===18?1:.5
   const v=min(east?1.224:2.112,.392+G*(.42+.62*tilt+.633*abs(cos(.341*p.x-.238*p.z))))
   const a=f.p(u-d*.38,.246,-.246),b=f.p(u+d*.295,.246+h,-.272)
   const m=f.p(u+d*.39,.231+h*(.5+.23*tilt),-.38-v)
   const n=f.p(u-d*.284,.26+h*(.472+.158*tilt),-.162-v)
   const c=(j+i)%7===0?melon:tilt>0?0x7783bc:0x364567
   g.tri(a,b,m,c,6);g.tri(a,b,n,tilt>.1?0x768a97:plum,6)
   g.tri(a,n,m,0x38304a,6);g.tri(n,b,m,tilt>.23?soda:0xdab8aa,7)
   g.rod(a,m,.024,c===melon?peach:soda,27,4)
   g.rod(m,b,.029,0xced3d5,6,4)
  }
 })
}
function nameplates(w,g,pc){
 const bay=pc===prism
 if(bay){
  // Double locators, on the southern promenade and the office approach.
  for(let [x,y,z,a] of [[-154.414,16.114,17.378,0],[-147,16.187,-49.616,pi]]){
   let {box,sign,p}=shopFrame(w,g,x,y,z,a)
   box(0,0,0,13.772,2.554,.638,moss)
   box(0,0,.344,13.712,2.491,.095,brass)
   for(let j of [-1,1]){
    box(j*5.67,0,-3.814,.331,1.036,7.319,satin)
    box(0,j*1.103,.436,13.241,.055,.041,glow,27)
   }
   sign('~0 折 光 湾|PRISM   BAY',0,0,.413,12.97,2.083,'#ffe5b6','#214443')
  }
 }else{
  for(let [x,y,z,a] of [[231,12.471,42.176,0],[232.63,16.823,-5.424,pi],[207.74,15.774,24.007,pi/2]]){
   const {box,sign}=shopFrame(w,g,x,y,z,a)
   box(0,0,0,9.811,2.714,.452,inkBlue)
   box(0,0,.248,9.645,2.621,.057,melon,27)
   for(let s of [-1,1]){
    box(s*4.38,0,-1.217,.304,1.641,2.167,inkBlue)
    for(let i=0;i<3;i++)box(s*(4.988+i*.199),0,.137,.131,1.937-i*.421,.411,i%2?melon:soda,27,s*.134)
   }
   sign('~7 漫 潮 社|INK    TIDE',0,0,.291,9.407,2.389,'#ecfdff','#171e39')
  }
 }
}
export function envelope(w,p,levels){
 const W=p===prism
 for(const t of levels){
  const {i,y,layer,edge,H,top}=t
  const roof=W&&y===31.5
  w.chunk(layer,p.name+' · '+t.code+' 外围护',g=>{
   if(roof)glazedEdge(g,t.edge,top)
   else facade(w,g,t)
   if(!W&&y>0)fins(g,t)
   if(y>=18&&W&&!roof){
    slab(g,y+H-.073,edge,[levels[i+1].edge],0xe7dbc2,13,.268,0xb68c63,4,brass)
   }
   if(roof)bead(g,edge,top+.266,.106,moss,6)
   if(y===18&&!W)slab(g,y+H+.022,t.edge,[],inkBlue,6,.334,0x2b2e40,15,melon)
   // Frames above a footbridge opening must not come down into its walking envelope.
   if(y===18&&!W)g.cuts=[slot(216,19.254,41.24,5.375,2.521,3.316)]
  },{retail:p.code,mall:true,dist:y<0?123:587})
  if(W&&y>0)w.chunk('park','折光湾 · 流釉遮阳板 '+t.code,g=>{
   ribbon(w,g,t,levels[i-1])
   if(y===18||y===22.5)g.cuts=[slot(-126.5,19.816,11.537,5.123,3.626,4.763),slot(-126.5,19.816,-44.81,5.123,3.626,4.763)]
  },{retail:p.code,dist:771})
 }
 w.chunk('park',p.name+' · 檐下铭牌',g=>nameplates(w,g,p),{retail:p.code,dist:349})
}
