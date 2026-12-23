import {V,P,pi,tau,sin,cos,min,max,abs,mix,round,hypot,floor,atan2,samples,rng,tint,clamp} from '../../../core/geo.js'
import {shopFrame,slab,roundRect,bead,rim,circle,inkBlue,plum,melon,soda,peach,oak,chalk,brass,glow,black,cream} from '../retailKit.js'
import {display,editions,artwork,blockPoster} from './printMarket.js'
const ecru=0xe4d7b5,silver=0xcbd2cd,gold=0xc39968,wood=0x844931,mint=0x357767,jet=0x282634
const hues=[0xe8bf88,0x925741,0x2f5851,0x353337,0x7b9ac5,0xe4917f,0xf4e7cb,0x6f4f96]
const trim=[wood,ecru,0xa7dfd2,ecru,0xb63c38,inkBlue,brass,0xa7cdf2]
function couture(w,g,v,form){
 const c=hues[v],lining=trim[v],female=(v+1)%3!==0,long=female&&v%2===1
 const Z=form?0:-.013
 const top=form?1.536:.002
 const fabric=(a,t,r=.0)=>{
  const q=a*tau,turn=t*t,collar=Math.max(0,1-t*11),drape=.012*sin(8*q+.4)+.008*cos(15*q-1.6*t)
  const radius=.217-.059*sin(t*pi)**2+.032*t-collar*.119+drape*(.256+.742*turn)+r
  const loose=sin(7*q+2*t)*.014*turn
  return V(radius*cos(q),top-.625*t-.011*cos(8*q)*t*t-.02*abs(cos(q)),Z+(.06+.061*(form?.91:.31)+loose+1.14*r)*sin(q))
 }
 g.grid(28,9,(u,v)=>fabric(u,v),c,28,true)
 for(let t of [.089,.951])g.tube(samples(28,u=>fabric(u,t,.002)),.006,lining,6,4,true)
 g.grid(16,3,(u,v)=>V(.083*cos(u*tau),top+v*.073-.015*cos(3*u*tau),Z+.071*sin(u*tau)),lining,28,true)
 if(form){
  g.cyl(0,.628,0,.019,1.222,silver,6,8)
  g.cyl(0,.038,0,.284,.073,inkBlue,6,18,.263,.681)
  g.cyl(0,1.598,0,.072,.207,ecru,13,12)
  g.ball(0,1.751,.011,.088,.122,.109,ecru,13,12,7)
  if(female){
   const h=long?.711:.4
   g.grid(40,5,(u,v)=>{
    const a=u*tau,r=.176+(.114+.024*sin(14*a+v*.6))*v
    return V(r*cos(a),1.054-v*h+.012*sin(7*a)*v,.661*r*sin(a))
   },v%2?c:lining,28,true)
   g.cyl(0,1.033,0,.198,.07,lining,28,16,.19,.714)
   for(let j of [-1,1])g.rod(V(j*.088,1.1,0),V(j*.108,.113,.016),.058,ecru,13,8,.035)
  }
  for(let j of [-1,1]){
   if(!female)g.rod(V(.102*j,1.07,0),V(.121*j,.121,0),.122,jet,28,12,.074)
   g.ball(.112*j,.141,.032,.061,.053,.112,jet,28,8,4)
  }
 }else{
  for(let j of [-1,1])g.rod(V(0,top+.083,Z),V(j*.191,top-.004,Z),.012,wood,4,6)
  g.tube(samples(8,u=>V(.032*cos(pi*u),top+.119+.037*sin(pi*u),Z)),.004,silver,6,4)
  g.rod(V(-.031,top+.119,Z),V(0,top+.062,Z),.004,silver,6,5)
 }
 for(let s of [-1,1]){
  const pt=(u,t)=>V(s*(.183+.107*sin(1.989*t))+.076*cos(tau*u)*(1-.271*t),top-.099-(v%2?.414:.307)*t,Z+.082*sin(tau*u)*(1-.161*t)+.027*t)
  g.grid(14,5,pt,c,28,true)
  g.tube(samples(14,u=>pt(u,.967)),.009,lining,28,5,true)
  g.tube(samples(14,u=>pt(u,.18)),.006,lining,28,5,true)
  if(form)g.rod(V(s*.29,top-.426,.029),V(s*.268,top-.61,.063),.046,ecru,13,7,.028)
 }
 const z=Z+(form?.128:.089)
 for(let j=0;j<5;j++)g.ball(0,top-.123-.103*j,z,.011,.011,.009,gold,6,6,3)
 for(let s of [-1,1]){
  const R=(x,h)=>V(s*x,top-h,z)
  g.tri(R(.039,.073),R(.102,.036),R(.064,.201),lining,28)
  g.rod(R(.032,.425),R(.144,.461),.006,lining,6,4)
 }
}
function knitRack(w,g,k){
 const base=k%2?inkBlue:wood
 g.box(0,.084,0,2.413,.163,.875,base,k%2?6:4)
 for(let side of [-1,1]){
  g.rod(V(side*1.083,.081,0),V(side*1.083,1.923,0),.024,gold,6,7)
  g.box(side*1.029,.269,0,.028,.241,.682,silver,6)
 }
 g.rod(V(-1.126,1.891,0),V(1.126,1.891,0),.023,silver,6,7)
 // Offset the drape rather than drawing intersecting boxes on a line.
 const rnd=rng(7382*k+482)
 for(let i=0;i<12;i++){
  const x=-.938+i*.171,coat=hues[(floor(i/3)+k*2)%8]
  const shift=rnd(-.018,.02)
  const y=1.726+rnd(-.03,.011),width=rnd(.21,.273)
  g.tube(samples(7,u=>V(x,.06+1.829+.034*sin(pi*u)-.049,.031*cos(pi*u))),.005,silver,6,4)
  g.rod(V(x,1.916,-.032),V(x,y+.044,-.062),.005,silver,6,4)
  for(let d of [-1,1])g.rod(V(x,y+.114,0),V(x,y-.017,d*width),.011,wood,4,5)
  const at=(u,t)=>{
   const a=tau*u,r=sin(2*pi*t+.8*i)*.011,hem=t*t
   return V(x+shift*t+cos(a)*(.053+.009*sin(4*a)+r),y-t*(.896+.032*sin(i))-.039*abs(sin(a))+.024*hem*sin(6*a),sin(a)*(width+.032*hem-.065*max(0,1-6*t))+.021*hem*cos(3*a))
  }
  g.grid(12,5,at,coat,28,true)
  g.tube(samples(12,t=>at(t,.06)),.009,trim[k],6,4,true)
  if(i%3===0)g.box(x,1.533,.252,.069,.129,.016,chalk,13)
 }
 g.box(0,1.965,0,2.423,.084,.152,base,6)
 g.box(0,1.924,.032,2.416,.02,.211,glow,27)
}

function tableware(w,g,index){
 const rand=rng(5112+index)
 const hue=[0xb86b43,0x40796a,0x686584,0x966955][index]
 g.cyl(0,.018,0,.159,.033,0xddd5b9,23,18,.173)
 g.cyl(0,.042,0,.133,.016,hue,6,20,.139)
 if(index%2){
  g.cyl(0,.096,0,.068,.138,ecru,23,20,.153)
  g.cyl(0,.166,0,.142,.009,0xb25931,6,20)
  g.ring(0,.172,0,.148,.009,hue,6,22)
  for(let i=0;i<7;i++)g.ring(.04*cos(i),.176+i*.002,.04*sin(i),.062,.006,0xe8c37c,6,12,.812,4)
  for(let i=0;i<16;i++)g.ball(rand(-.08,.08),.184,rand(-.073,.081),.015,.009,.014,i%3?0x64873a:melon,6,6,4)
 }else{
  for(let i=0;i<4;i++){
   const a=i*pi*.5
   g.ball(cos(a)*.071,.081,sin(a)*.067,.048,.032,.054,i%2?0xe8b449:0x86ae5e,13,8,4)
  }
  g.cyl(0,.093,0,.061,.083,chalk,13,12,.036)
 }
 for(let j of [-1,1])g.box(.169+j*.009,.045,-.012,.005,.008,.246,wood,4,.051)
 g.cyl(-.189,.091,-.118,.043,.179,0x99bbbf,25,10,.056)
 g.cyl(-.189,.07,-.118,.04,.136,index%2?0xe69c46:0xb85e3d,6,10,.046)
 g.rod(V(-.184,.091,-.109),V(-.161,.263,-.156),.004,glow,6,4)
}
function bistro(w,g,i){
 const top=i%2?mint:wood
 g.cyl(0,.055,0,.253,.108,black,6,16,.151)
 g.cyl(0,.421,0,.033,.772,gold,6,8)
 g.cyl(0,.776,0,.557,.084,top,i%2?23:4,28)
 g.ring(0,.795,0,.555,.012,gold,6,28,1,4)
 for(let s of [-1,1]){
  const z=s*.888
  for(let a of [-1,1])for(let b of [-1,1])g.rod(V(.219*a,.008,z+.184*b),V(.166*a,.474,z+.134*b),.014,gold,6,5,.023)
  g.cyl(0,.456,z,.241,.077,top,4,18,.251,.931)
  g.cyl(0,.511,z,.228,.055,i%2?cream:melon,28,18,.212,.903)
  for(let a of [-1,1])g.rod(V(.182*a,.412,z+.09*s),V(.226*a,.892,z+.138*s),.018,top,4,5)
  const pt=t=>V(.232*cos(t*pi),.889,z+(.119+.135*sin(t*pi))*s)
  g.grid(14,1,(t,v)=>P(pt(t),0,v?.024:-.11,0),top,4)
  g.tube(samples(14,pt),.027,oak,4,6)
 }
 g.cyl(.364,.906,0,.037,.198,gold,6,8,.021)
 for(let z0 of [-1,1]){
  g.rod(V(.362,.998,0),V(.376,1.157,.044*z0),.003,mint,6,4)
  g.ball(.376,1.165,.044*z0,.031,.027,.038,z0>0?melon:peach,6,6,4)
 }
}
function prep(w,g,i){
 const {box}=shopFrame(w,g,0,0,0)
 for(let s of [-1,1]){
  const x=.301*s
  for(let j=0;j<5;j++)g.cyl(x,.026+.032*j,.081,.216,.028,chalk,23,14,.23,.713)
  for(let j=0;j<4;j++)g.cyl(x+(j-1.5)*.111,.069,-.171,.046,.138,j%2?mint:peach,6,9,.056)
 }
 for(let j=0;j<2;j++){
  const z=.048*j-.097
  g.cyl(0,.146,z,.065,.281,i%2?ecru:melon,6,8,.021)
 }
}
export function shopAssets(w){
 for(let i=0;i<8;i++)w.template('成衣 · '+i,g=>couture(w,g,i,true))
 for(let i=0;i<4;i++){
  w.template('衣架 · '+i,g=>knitRack(w,g,i))
  w.template('食器 · '+i,g=>tableware(w,g,i))
 }
 for(let i=0;i<2;i++){
  w.template('双人桌 · '+i,g=>bistro(w,g,i))
  w.template('取餐位 · '+i,g=>prep(w,g,i))
 }
}
// All frontages use a common local coordinate system, including collisions
// and the replacement photographic props loaded by the close-up renderer.
export function rail(F,u,z,i,r=0){
 F.item('衣架 · '+(i%4),u,.052,z,r,.982,56)
 F.block(u,z,2.378,.893,r)
}
export function dressed(F,u,z,i,r=0){
 F.box(u,.129,z,.994,.238,.994,i%2?cream:inkBlue,23,r)
 F.box(u,.253,z,1.026,.031,1.026,i%2?peach:brass,6,r)
 F.item('成衣 · '+(i%8),u,.268,z,r,1,63)
 F.block(u,z,1.052,1.052,r)
}
export function supper(F,u,z,i,r=0){
 F.item('双人桌 · '+i%2,u,.039,z,r,1,63)
 F.block(u,z,1.173,2.292,r)
 for(let s of [-1,1]){
  const x=u-.318*s*sin(r),v=z+.318*s*cos(r)
  F.item('食器 · '+(i+(s>0?0:1))%4,x,.854,v,r+(s>0?0:pi),.943,28)
 }
}
export function desk(w,g,x,y,z,a,W,label,index=0,hue=mint){
 const F=display(w,g,x,y,z,a),{box,p,block,sign}=F,N=W*.5
 box(0,.539,0,W,1.031,.863,hue,index%2?6:4)
 box(0,.136,0,W+.033,.154,.891,brass)
 box(0,1.098,0,W+.126,.108,1.015,chalk,23)
 box(0,1.01,.453,W-.021,.037,.039,glow,27)
 for(let i=0;i<W/.087;i++)box(-N+i*.087+.019,.58,.444,.032,.71,.032,i%4?brass:0x795439)
 block(0,0,W+.063,1.01)
 if(label){
  const width=min(W*.78,2.559)
  box(0,.626,.483,width+.182,.487,.054,inkBlue)
  sign(label,0,.626,.518,width,.384,'#fff3d7','#222f40')
 }
 box(N-.526,1.203,0,.362,.098,.292,black)
 box(N-.527,1.359,0,.067,.261,.05,silver)
 box(N-.526,1.468,0,.458,.269,.061,inkBlue)
 box(N-.526,1.468,.034,.397,.227,.015,0x368487)
 for(let j=0;j<6;j++)box(N-.58,1.537-.026*j,.044,.191+.034*sin(j),.013,.007,j===0?glow:soda,27)
 box(N-.951,1.218,.112,.187,.126,.168,black)
 for(let j=0;j<4;j++)box(N-.951,1.292,.083+j*.031,.136,.027,.013,silver)
 box(-N+.246,1.261,0,.223,.228,.214,hue)
 for(let j=0;j<7;j++)g.rod(p(-N+.246,1.359,0),p(-N+.287+.068*cos(j),1.516+.094*sin(j),.047*sin(j)),.007,brass,6,4)
 return F
}
export function dressingMirror(w,g,x,y,z,a,id){
 const F=display(w,g,x,y,z,a),{p,box,block}=F
 const edge=id%2?gold:plum
 box(0,1.487,0,1.253,1.247,.126,edge)
 box(0,1.484,.077,1.108,1.121,.047,0x93afb8,6)
 box(0,1.505,.116,1.083,1.088,.018,0x7295a9,25)
 for(let s of [-1,1])for(let j=0;j<5;j++){
  const X=p(.602*s,1.059+.227*j,.123)
  g.ball(X.x,X.y,X.z,.048,.048,.048,glow,27,8,5)
 }
 for(let j=0;j<5;j++){
  const X=p((j-2)*.269,2.126,.119)
  g.ball(X.x,X.y,X.z,.044,.044,.044,glow,27,8,5)
 }
 box(0,.819,.314,1.624,.096,.678,chalk,23)
 for(let s of [-1,1])box(.699*s,.419,.321,.171,.8,.553,edge)
 for(let j=-2;j<=2;j++){
  const b=p(.466+.031*sin(j),.944,.297+j*.051)
  g.cyl(b.x,b.y,b.z,.032,.149,j%2?melon:brass,6,8)
  g.cyl(b.x,b.y+.086,b.z,.025,.04,inkBlue,6,8)
 }
 for(let i=0;i<3;i++){
  box(-.388,.889+i*.057,.368,.283,.046,.187,i%2?melon:plum)
  box(-.221,.967,.31,.013,.166,.111,gold)
 }
 const c=p(0,0,1.012)
 g.cyl(c.x,y+.082,c.z,.229,.119,black,6,16,.086)
 g.cyl(c.x,y+.305,c.z,.037,.427,gold,6,8)
 g.cyl(c.x,y+.494,c.z,.217,.126,id%2?melon:inkBlue,28,18,.24)
 block(0,.377,1.598,.701);block(0,1.012,.56,.56)
}
