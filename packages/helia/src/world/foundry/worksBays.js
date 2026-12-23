// Four ways of bringing light into the workshops. Window bays are set
// independently of the current ground-floor leases.
import {pi,sin,cos,tint,mix,abs} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const steel=0x3e4f4c,lead=0x3a4445,brass=0xbb8d56,stone=0xbfad92,eggshell=0xe4d8be,
 ochre=0xa15a39,glow=0xffd48a,teal=0x386c63,clay=0x904128
function vent(frame,u,Y,H,W,o=.173){
 const {map,box}=frame
 const at=(v,t,d=0)=>map(u+v*W*.5,Y+H*t,o+.264*(1-t)+d)
 frame.g.quad(at(-1,0),at(1,0),at(1,1),at(-1,1),0x69847c,1)
 for(let s of [-1,1]){
  frame.g.rod(at(s,0,.04),at(s,1,.04),.055,lead,6,5)
  frame.g.rod(at(.43*s,0,0),at(.43*s,1,0),.032,steel,6,4)
  frame.g.rod(at(.851*s,.193),map(u+.415*s*W,Y-.18,.063),.021,brass,6,5)
 }
 box(u,Y,o+.251,W+.147,.115,.164,steel,6)
 box(u,Y+H,o,W+.189,.119,.162,steel,6)
}
function segmental(F,u,w,H,c){
 const {g,map,box}=F
 const spring=H-1.63,half=w*.5-.347,sag=.94
 const p=(a,d,y)=>map(u+cos(a)*(half+d),spring+sin(a)*(sag+d),y)
 // Fanlight, spandrels and individual radial glazed bricks.
 g.grid(18,1,(t,v)=>map(u+cos(pi*t)*(half+.044),mix(spring+sin(pi*t)*(sag+.071),H-.283,v),.321),c,19)
 g.grid(20,1,(t,v)=>p(t*pi,-.026,.087+.454*v),ochre,19)
 for(let j=0;j<17;j++){
  const t=j*pi/17+.003,b=t+pi/17-.006
  const h=j===8?.30:.213
  const col=j===8?stone:tint(c,.795+.117*cos(j*27))
  g.quad(p(t,-.028,.561),p(t,h,.561),p(b,h,.561),p(b,-.028,.561),col,j===8?23:19)
  g.quad(p(t,h,.304),p(t,h,.561),p(b,h,.561),p(b,h,.304),clay,19)
 }
 const m=map(u,spring,.15)
 for(let j=1;j<8;j++)g.rod(m,p(j*pi/8,-.021,.15),.027,teal,6,5)
 g.rod(map(u,spring,.093),map(u,spring,.223),.159,brass,6,12)
 box(u,spring,.251,w-.48,.101,.24,teal,6)
 for(let i=-1;i<=1;i++)box(u+i*half*.504,(.616+spring)*.5,.158,.075,spring-.588,.173,teal,6)
 box(u,spring-.283,.117,w-.393,.053,.158,teal,6)
 box(u,.559,.372,w-.415,.19,.736,stone,23)
}
function screen(F,u,w,h,phase){
 const {g,map,box}=F
 const hi=h-.412,lo=.636
 box(u,.433,.353,w-.1,.226,.931,eggshell,23)
 box(u,.569,.441,w-.143,.043,.671,brass,6)
 box(u,hi-.092,.433,w-.143,.154,.769,eggshell,23)
 box(u,hi-.217,.416,w-.148,.031,.534,glow,5)
 box(u,h*.671,.127,w,.081,.164,0x9b805e,6)
 for(let i=-2;i<=2;i++){
  const mid=u+i*(w-.393)*.2
  const a=.36+.363*sin(.59*i+phase)
  const p=(d,t,v=0)=>map(mid+sin(a)*d+v,mix(lo,hi-.155,t),.211+cos(a)*d)
  // Porcelain fins turn to shield the upper west-facing studios.
  g.quad(p(0,0,-.04),p(0,1,-.04),p(.625,1,-.04),p(.625,0,-.04),0xe2d1b7,23)
  g.quad(p(0,0,.04),p(0,1,.04),p(.625,1,.04),p(.625,0,.04),0xecdcc4,23)
  g.quad(p(.626,0,-.04),p(.626,0,.04),p(.626,1,.04),p(.626,1,-.04),i===0?brass:eggshell,6)
  box(mid,(lo+hi)*.5,.134,.084,hi-lo,.195,0x7e6449,6)
 }
}
function freight(F,u,w,H,brace){
 const {g,map,box}=F
 const green=0x41635a
 box(u,.622,.362,w,.235,.883,0x684635,6)
 box(u,.766,.506,w,.054,.562,0xaf8d67,6)
 box(u,H-.672,.326,w-.348,.331,.497,lead,6)
 box(u,H-.882,.335,w-.364,.110,.642,steel,6)
 for(let j=-2;j<=2;j++)box(u+j*w/6,.5*H,.247,.092,H-1.24,.215,green,6)
 for(let y of [1.779,H-2.035])box(u,y,.185,w-.27,.094,.196,green,6)
 if(brace){
  for(let j of [-1,1]){
   g.rod(map(u-j*w*.457,.783,.51),map(u+j*w*.457,H-.922,.51),.069,0x91694b,6,5)
   box(u-j*w*.444,.874,.497,.289,.259,.206,lead,6)
  }
  box(u,H*.49,.534,.301,.286,.184,brass,6)
 }else{
  for(let j of [-1,1]){
   const x=u+j*(w*.5-.497)
   box(x,H*.516,.29,.116,H-1.246,.236,lead,6)
   for(let i=0;i<3;i++)box(x,H*.516+(i-1)*.317,.557,.204,.067,.152,brass,6)
  }
 }
}
function engine(F,u,w,H,open){
 const {g,map,box}=F
 box(u,.862,.449,w-.351,.228,.735,stone,23)
 box(u,H-.813,.453,w-.274,.204,.582,0xbc9470,13)
 box(u,H-1.00,.325,w-.298,.092,.367,lead,6)
 for(let k=-2;k<=2;k++)box(u+k*(w-.726)/5,H*.446,k===0?.183:.156,k===0?.098:.067,H*.687,.147,lead,6)
 for(let y of [2.201,3.601,4.907])box(u,y,.139,w-.403,.071,.144,steel,6)
 if(open)vent(F,u,4.905,H-5.888,w-.948,.197)
 else for(let k=-1;k<=1;k++)box(u+k*(w-.72)/4,H-1.581,.148,.073,1.147,.143,steel,6)
}
function sconce(F,u,y){
 const {map,box,g}=F
 box(u,y,.622,.262,.453,.244,lead,6)
 g.rod(map(u,y,.633),map(u,y+.214,1.286),.041,steel,6,6)
 g.rod(map(u,y+.231,1.286),map(u,y+.026,1.286),.069,brass,6,6)
 const p=map(u,y,1.285)
 ;(g.w.yardSconces??=[]).push(p)
 g.cyl(p.x,p.y,p.z,.301,.19,teal,6,10,.128)
 g.cyl(p.x,p.y-.115,p.z,.308,.043,brass,6,10)
 g.cyl(p.x,p.y-.169,p.z,.206,.076,glow,5,10)
 g.ball(p.x,p.y-.231,p.z,.085,.137,.085,glow,5,7,4)
}
export function workshopBay(g,id,edge,a,A,L,n,H,brick,trim,k,primary){
 const F={g,...shopFrame(g,a,A)},w=L/n
 const {map,box}=F
 let lower=id===14?.847:id===15?.534:id===16?.674:.39
 box(L/2,lower/2,.192,L+.016,lower,.532,brick,k)
 box(L/2,H-.263,.223,L+.025,.535,.439,brick,k)
 box(L/2,H-.433,.458,L+.043,.093,.213,id===17?brass:trim,6)
 for(let j=0;j<n;j++){
  const u=w*(j+.5),phase=j+3*edge+id
  if(id===15)segmental(F,u,w,H,brick)
  else if(id===17)screen(F,u,w,H,phase*1.15)
  else if(id===16)freight(F,u,w,H,j===0||j===n-1||(!primary&&phase%4===2))
  else engine(F,u,w,H,phase%3!==1)
 }
 for(let j=0;j<=n;j++){
  const x=w*j,thin=id===17
  const d=thin?.398:id===14?.743:.619
  box(x,H*.5,.247,d,H-.082,.863,brick,k)
  if(thin){
   for(let s of [-1,0,1])box(x+s*.119,H*.5,.662,.055,H-.462,.182,eggshell,23)
  }else{
   box(x,H-.569,.351,d+.175,.267,.776,id===16?trim:brick,k)
   box(x,.334,.344,d+.114,.316,.816,brick,k)
   if(id===14)box(x,H-1.054,.358,d+.087,.246,.803,ochre,19)
   if(id===16)for(let k of [1.346,H-1.402])box(x,k,.693,.289,.296,.055,lead,6)
  }
  if(j>0&&j<n){
   if(j%3===(edge+1)%3&&(!primary||abs(x-.5*L)>6.111))sconce(F,x,thin?.835:id===15?.762:1.584)
   else if(!primary&&(j===1||j===n-1)&&!thin){
    g.rod(map(x,-.332,.781),map(x,H-.36,.781),.094,teal,6,9)
    for(let h of [-.118,1.137,H-.724])g.rod(map(x,h-.066,.781),map(x,h+.066,.781),.143,brass,6,10)
   }
  }
 }
}
// Recesses on the quiet sides face the nursery and access lanes.
export function backWindow(g,F,id,u,w,j){
 const {box,map}=F
 const face=id===17?eggshell:id===16?lead:stone
 const sub=id===15?teal:id===17?0xab8964:lead
 box(u,4.312,.203,w-.443,.189,.433,face,13)
 box(u,1.406,.153,w-.611,.072,.165,sub,6)
 for(let k of [-1,1]){
  box(u+k*(w-.69)*.244,2.691,.144,.063,3.187,.18,sub,6)
  box(u+k*(w-.636)*.5,2.625,.205,.108,3.256,.21,sub,6)
 }
 if(id===14&&j%3===0)vent({...F,g},u,2.843,1.34,w-.817,.243)
 else if(id===17){
  for(let k=-2;k<=2;k++)box(u+k*(w-.862)*.2,3.526,.251,.049,1.443,.351,eggshell,6)
 }
 if(j%4===1&&id!==17){
  const x=u-w*.5
  box(x,3.653,.209,.246,.369,.351,lead,6)
  g.rod(map(x,3.647,.335),map(x,3.871,.776),.037,brass,6,6)
  g.rod(map(x,3.871,.776),map(x,3.756,.776),.046,steel,6,6)
  const p=map(x,3.687,.776)
  ;(g.w.yardSconces??=[]).push(p)
  g.cyl(p.x,p.y,p.z,.254,.146,teal,6,9,.081)
  g.cyl(p.x,p.y-.079,p.z,.208,.061,glow,5,9)
 }
}
