import {V,P,pi,tau,sin,cos,hypot,atan2,mix,abs,min,max,round,samples,rng} from '../../../core/geo.js'
import {shopFrame,roundRect,bead,rim,circle,slab,inkBlue,plum,melon,soda,peach,oak,chalk,brass,glow,black,cream} from '../retailKit.js'
import {display,editions,artwork,blockPoster} from './printMarket.js'
import {rail,dressed,desk,dressingMirror} from './studioKit.js'

// The fair is set for a small performance in front of the folding screens.
// Speakers, return monitors, lamps and steelwork share a set of prototypes.
const oxide=0x212433,silver=0x9ba5af,charcoal=0x161c27,velour=0x353155,silk=0xf3dcd5,gold=0xc58e55
const green=0x285952,ultra=0x383a78
const centre=228.79
function equipment(w){
 w.template('潮绘 · 扩声',g=>{
  const F=shopFrame(w,g,0,0,0),{box,p}=F
  box(0,0,0,.881,.642,.591,charcoal)
  for(let x of [-.213,.213]){
   g.rod(p(x,0,.292),p(x,0,.339),.188,oxide,6,18,.182)
   g.rod(p(x,0,.336),p(x,0,.343),.157,0x0f1119,6,18,.114)
   g.rod(p(x,0,.34),p(x,0,.352),.071,0x333345,6,14,.051)
  }
  for(let j=-9;j<=9;j++)box(j*.044,0,.366,.009,.49,.009,0x3d424e)
  for(let s of [-1,1]){
   box(0,s*.269,.341,.863,.054,.122,black)
   box(s*.389,0,-.179,.129,.448,.063,silver)
  }
  box(0,-.27,.407,.086,.049,.012,peach,27)
 })
 for(let i=0;i<3;i++)w.template('潮绘 · 灯架'+i,g=>{
  const F=shopFrame(w,g,0,0,0),{box,p}=F
  box(0,-.097,0,.497,.18,.416,black)
  for(let s of [-1,1])box(s*.296,-.256,0,.097,.47,.129,oxide)
  const a=p(0,-.287,-.146),b=p(0,-.45,.149),dir=b.clone().sub(a).normalize()
  g.rod(a,b,.198,charcoal,6,12,.235)
  for(let j=0;j<4;j++){
   const m=a.clone().lerp(b,.121+j*.18)
   g.rod(m,m.clone().addScaledVector(dir,.025),.239+j*.006,oxide,6,12)
  }
  g.rod(b,b.clone().addScaledVector(dir,.049),.184,[soda,melon,peach][i],27,16,.199)
 })
}
function lattice(g,A,B,r=.219){
 const delta=B.clone().sub(A),count=round(delta.length()/(r*2.24))
 const h=abs(delta.y)>1?V(1,0,0):V(0,1,0),u=h.clone().cross(delta).normalize()
 const pick=(v,s,t)=>A.clone().lerp(B,v).addScaledVector(h,s*r).addScaledVector(u,t*r)
 for(let s of [-1,1]){
  for(let t of [-1,1])g.rod(pick(0,s,t),pick(1,s,t),.036,silver,6,6)
  for(let i=0;i<count;i++){
   const j=i%2?-1:1,k=i/count,l=(i+1)/count
   g.rod(pick(k,s,j),pick(l,s,-j),.019,silver,6,4)
   g.rod(pick(k,j,s),pick(l,-j,s),.018,silver,6,4)
  }
 }
}
function platform(w,g){
 const y=18,x=centre,z=3.206
 const F=display(w,g,x,y,z),{p,box,block,sign,item}=F
 const edge=roundRect(x-8.576,x+8.576,z-5.207,z+4.447,.803)
 slab(g,y+.772,edge,[],0x272c3e,6,.754,oxide,6,velour)
 for(let h of [.085,.548,.68])bead(g,edge,y+h,.036,h>.6?peach:soda,27)
 block(0,-.381,17.138,9.629)
 const arc=(a,b,R,h,d,r,c,k=27)=>g.tube(samples(56,t=>p(cos(mix(a,b,t))*R,h+sin(mix(a,b,t))*R,d)),r,c,k,8)
 for(let s of [-1,1]){
  const c=s<0?soda:melon
  // Four shallow flight cases double as stairs to the wings.
  for(let j=0;j<4;j++){
   box(s*(8.734+.313*j),.078*(4-j),-2.624,.318,.156*(4-j),1.951,oxide)
   box(s*(8.851+.313*j),.156*(4-j),-2.624,.056,.02,1.896,cream)
  }
  block(s*9.197,-2.624,1.289,1.974)
  for(let u of [7.991,8.214,8.393])box(s*u,4.618,-2.192,.095,7.719,.281,u<8?peach:c,27)
  lattice(g,p(7.728*s,.788,-3.566),p(7.728*s,9.951,-3.566))
  const xx=6.78*s
  for(let i=0;i<5;i++)item('潮绘 · 扩声',s*(7.651+.016*i),7.611-i*.647,1.941,-s*.12,1,96)
  for(let r of [-.31,.31])g.rod(p(7.656*s+r,7.877,1.96),p(7.656*s+r,9.568,1.96),.044,silver,6,6)
  for(let i=0;i<2;i++)item('潮绘 · 扩声',xx,1.096+.656*i,3.294,-s*.214,1,79)
  for(let j=0;j<3;j++){
   const u=(5.507+j*.781)*s
   blockPoster(w,g,x+u,y+4.59+sin(j)*.866,z-2.374,-s*.191,(j+(s<0?2:1))%3,.69,5.217,false)
  }
  // Close-set folded theatre cloth with a scalloped lower edge.
  g.grid(96,9,(u,v)=>p(s*(5.127+3.256*u),.816+v*7.569+.038*sin(53*u),-3.164+.105*sin(81*u)+.093*(1-v)),velour,28)
  for(let i=0;i<4;i++)item('潮绘 · 灯架'+(i+1)%3,s*(2.915+i*1.293),9.292,2.853,s*pi*.869,.982,81)
 }
 lattice(g,p(-7.883,9.937,-3.564),p(7.883,9.937,-3.564))
 lattice(g,p(-9.366,9.532,2.856),p(9.366,9.532,2.856))
 for(let r of [-8.773,-2.667,2.667,8.773])g.rod(p(r,9.663,2.853),p(r,11.564,2.853),.034,oxide,6,5)
 box(0,4.74,-3.186,10.151,7.797,.553,oxide)
 const u=4.991,h=3.836,v=-2.892
 g.quad(p(-u,4.74-h,v),p(u,4.74-h,v),p(u,4.74+h,v),p(-u,4.74+h,v),0xffffff,40)
 for(let j=0;j<8;j++){
  const a=pi*.25*j
  arc(a+.053,a+.702,3.83+.141*sin(a),4.817,-2.699,.055,[soda,melon,peach][j%3])
  arc(a+.071,a+.457,4.071,4.817,-2.659,.023,peach)
 }
 for(let j=-1;j<=1;j++){
  const l=j===0?3.66:2.874
  blockPoster(w,g,x+1.68*j,y+5.377-.181*j*j,z-2.418,-j*.087,j+1,1.565,l,false)
 }
 box(0,3.872,-2.117,6.515,1.149,.213,ultra)
 sign('~3 潮绘祭|INK TIDE   LIVE',0,3.874,-1.997,6.385,1.061,'#fff3d9','#232448')
 for(let j=-1;j<=1;j++){
  const Z=j===0?3.58:3.301
  item('潮绘 · 扩声',j*3.861,1.026,Z,-j*.397,.774,71)
  // Braided signal cable to the downstage monitors.
  g.tube(samples(23,t=>p(j*3.861+(6.48-j*3.861)*t,.788,Z+.241*sin(t*6.14)-.411*t)),.013,black,6,4)
 }
 for(let i=0;i<20;i++){
  const u=(i-9.5)*.828
  box(u,.816,4.11,.457,.076,.177,i%3===0?melon:soda,27)
 }
 // Keyboard, X stand, sampler pads and a two-channel desk.
 for(let s of [-1,1]){
  let k=s>0?3.899:-3.972
  for(let q of [-1,1]){
   for(let z of [-.146,.153])g.rod(p(k+.492*q,.785,.896+z),p(k-.487*q,1.763,.896+z),.032,silver,6,6)
   box(k+.478*q,.806,.896,.079,.051,.506,oxide)
  }
  box(k,1.778,.896,1.667,.132,.514,black)
  box(k,1.736,1.161,1.649,.051,.022,s>0?soda:melon,27)
  if(s<0){
   for(let j=-22;j<=22;j++){
    const u=k+.0339*j
    box(u,1.847,.827,.032,.042,.29,chalk)
    if([0,1,3,4,5].includes((j+28)%7))box(u+.018,1.878,.912,.024,.042,.166,charcoal)
   }
  }else{
   for(let i=0;i<8;i++)for(let j=0;j<4;j++)
    box(k+.098*i-.376,1.854,.73+.096*j,.081,.039,.078,(j+i)%6?plum:soda,(j+i)%6?6:27)
   for(let i=0;i<6;i++)box(k-.621,1.873,.702+.073*i,.233,.061,.041,silver)
  }
 }
 g.cyl(x,y+.812,z+2.862,.241,.075,oxide,6,14)
 g.rod(p(0,.832,2.862),p(0,2.257,2.862),.019,silver,6,6)
 g.rod(p(0,2.249,2.995),p(0,2.277,2.619),.025,black,6,6)
 g.rod(p(0,2.269,2.703),p(0,2.283,2.573),.046,silver,6,10,.052)
}
function dressing(w,g){
 const x=240.296,y=18,z=19.269,D=4.217,W=8.915
 const F=display(w,g,x,y,z),{p,box,block}=F
 const left=display(w,g,x-.112,y,z,pi/2)
 for(let s of [-1,1]){
  box(W/2,1.935,D*s,W,3.871,.149,ultra)
  block(W/2,D*s,W,.168)
  box(0,1.927,(D+1.061)*.5*s,.167,3.857,D-1.061,velour)
  block(0,(D+1.061)*.5*s,.174,D-1.061)
  box(0,1.392,1.087*s,.249,2.796,.092,gold)
  left.box(1.092*s,1.425,.046,.057,2.91,.075,peach,27)
  for(let i=-2;i<=2;i++)left.box(s*2.648+i*.478,1.963,.006,.308,3.816,.129,i%2?ultra:plum)
 }
 box(0,3.372,0,.23,1.047,2.137,velour)
 box(0,2.851,0,.261,.062,2.182,glow,27)
 box(W,1.935,0,.167,3.871,2*D,silk)
 block(W,0,.174,2*D)
 box(W/2,3.886,0,W+.213,.121,2*D+.223,oxide)
 left.sign('~0 化妆间|DRESSING',0,3.314,.084,2.105,.55,'#fff3c9','#252644')
 // Parted drape and a screen door block direct views to the mirrors.
 const curve=(t,u)=>left.p(-1.028+t*(.474+.401*u*u),.092+2.643*u,.061*sin(37*t)-.117)
 g.grid(21,4,curve,0x8d5065,28)
 g.tube(samples(23,t=>curve(t,.191)),.013,brass,6,4)
 left.block(-.769,-.134,.637,.23)
 box(2.194,1.007,0,.081,2.018,2.611,plum)
 block(2.194,0,.129,2.611)
 for(let s of [-1,1])box(2.194,.057,.891*s,.577,.101,.109,black)
 for(let i=0;i<3;i++)dressingMirror(w,g,x+W-.266,y,z+(i-1)*2.264,pi/2,i+1)
 for(let i=0;i<2;i++)dressingMirror(w,g,x+3.216+i*2.187,y,z-D+.259,0,i)
 for(let i=0;i<2;i++)rail(F,2.288+i*2.681,D-.742,i+1)
 for(let j=0;j<4;j++)box(1.71+1.833*j,3.783,0,.108,.074,6.813,glow,27)
 for(let i=0;i<3;i++){
  const f=blockPoster(w,g,x+1.69+i*2.734,y+1.828,z+D+.166,0,i,1.749,2.893)
  const id=editions[i]
  f.box(0,1.667,0,2.462,.086,.112,id[2],27)
 }
 // Directional schedule faces the queue at the lifts.
 const board=display(w,g,x+5.871,y,z-D-.154,pi)
 board.box(0,1.942,0,4.871,2.319,.079,oxide)
 for(let [i,q] of ['~3 演出时间|LIVE PROGRAMME','~8 13.00   叶响|GLASSHOUSE','~8 15.30   晚班车|LAST CAR','~8 18.00   观星手札|ORRERY'].entries())
  board.sign(q,0,2.739-.518*i,.053,4.731,.49,i?editions[i-1][4]:'#232349',i?'#232542':'#f6bb98')
}
const topics=[1,5,4,6,10,2,8,7,9,3,0,11,3,11,7,0]
const paper=[0x394058,0x9e5363,0x2d756e,0x473357,0xca7e29,0xa64028,0x2d5884,0xcc5e27,0x2a5e41,0x204a69,0xef9a57,0x804879]
const zines=['解潮书局','麦芒小铺','第七码头','昼与夜','海内画室','糖屑社','纸飞行器','星尘台','南窗藏书','早班船','赤道工作室','灯鱼公社','浮岛创社','鲸落星图','四月刊','轨道画集']
function booth(w,g,x,z,a,i){
 const y=18,F=display(w,g,x,y,z,a),{box,block,item,sign,cover,p}=F
 const j=(i*2+1)%3,id=topics[i],H=paper[id],c=editions[j][2]
 const N=i%2?1:-1
 const uid=(i<6?'A':i<12?'B':'C')+String(i%6+1).padStart(2,'0')
 const sharp=i%3
 // 76 cm folding trestle with individually hung art and handwritten price labels.
 for(let s of [-1,1]){
  box(s*1.073,.377,0,.043,.761,.543,silver)
  box(s*1.073,.05,0,.106,.091,.623,oxide)
  box(s*1.41,1.378,-1.911,.078,2.749,.077,oxide)
  box(s*1.41,.064,-1.911,.194,.081,.426,oxide)
 }
 box(0,.765,0,2.71,.091,.845,silk,13)
 box(0,.784,0,2.724,.063,.862,H,28)
 block(0,0,2.718,.872)
 for(let k=0;k<2;k++)box(k*.78-.239,.224,-.127,.616,.376,.477,0xb78457,4)
 box(.783,.405,-1.528,.451,.063,.428,silver)
 for(let s of [-1,1])g.rod(p(.783+.172*s,.023,-1.363),p(.783-.172*s,.366,-1.659),.018,black,6,5)
 block(.783,-1.528,.512,.471)
 g.grid(41,5,(u,v)=>p((u-.5)*2.725,.169+.634*v+.024*sin(19*u)*(1-v),.442+.021*cos(u*61)*(1-v)),H,28)
 box(0,.486,.495,1.224,.401,.029,c)
 sign('~8 '+uid+'   '+zines[i],0,.49,.519,1.181,.348,'#fff8e8','#282738')
 box(0,1.425,-1.903,2.788,2.512,.031,0x323043,28)
 block(0,-1.911,2.877,.151)
 for(let k=0;k<3;k++){
  const u=(k-1)*.826
  if(i>=12&&k===sharp)item('漫潮社 · 立牌组'+(i+k)%3,u,.82,.038,0,.834,24)
  else{
   for(let n of [-1,1]){
    const x=u+n*.179,nh=3+(k+i+5*n+10)%4
    box(x,.823+.013*nh,.056,.299,.026*nh,.387,silk,13)
    for(let v=0;v<nh;v++)box(x,.83+v*.026,.056,.303,.007,.394,n>0?oxide:H)
    cover(x,.829+.026*nh,.056,.294,.379,n>0?id:(id+k+6)%12,pi/2)
   }
   box(u,1.018,-.211,.295,.378,.046,H)
   cover(u,1.021,-.184,.276,.363,id)
  }
  box(u,.889,.344,.212,.142,.022,cream,13)
  sign(['~8  ¥ 25','~8  ¥ 48','~8  ¥ 60'][(i+k)%3],u,.894,.362,.199,.109,'#3b3142','#f8dba8')
 }
 box(0,2.613,-1.841,2.868,.459,.111,H)
 box(0,2.346,-1.841,2.836,.044,.144,c,27)
 sign('~'+[2,1,7,6,3,0][i%6]+' '+zines[i]+'|'+uid+'   /   INK  TIDE',0,2.608,-1.778,2.68,.412,editions[j][4],editions[j][3])
 if(i%4===0){
  cover(-.469,1.333,-1.864,1.518,1.884,id)
  for(let k=0;k<2;k++)cover(.826,.994+k*.812,-1.864,.647,.763,id+5+k)
 }else if(i>=12)artwork(g,F,0,1.417,-1.864,2.507,1.617,-1)
 else if(i%2){
  for(let k=-1;k<=1;k++)cover(k*.88,1.437+.209*cos(k*1.2+i),-1.854,.85,1.147,k===0?id:id+6+k)
 }else{
  for(let s of [-1,1])cover(s*.642,1.36+.086*s,-1.863,1.227,1.559,s>0?id+4:id)
 }
 // Clipped banner at one end, leaving the other side open for the artist.
 box(N*1.307,1.476,-.218,.031,1.454,.031,silver)
 box(N*1.052,2.17,-.218,.599,.025,.043,silver)
 cover(N*1.044,1.745,-.229,.46,.813,id)
 for(let k of [-1,1])box(N*1.044+.13*k,2.15,-.201,.04,.084,.036,peach)
 ;(w.zineBooths??=[]).push({p:p(-.119,0,-1.067),a,i})
}
function fair(w,g){
 for(let j=0;j<2;j++)for(let k=0;k<3;k++){
  const u=k+3*j,x=(j?235.043:221.68)+3.11*k
  booth(w,g,x,28.317,pi,u)
  booth(w,g,x,32.549,0,u+6)
 }
 for(let i=0;i<4;i++)booth(w,g,212.953,26.914+i*3.121,-pi/2,i+12)
 const F=desk(w,g,239.326,18,37.687,pi,5.765,'~0 同人摊位咨询|ARTIST ALLEY',2,ultra)
 F.item('漫潮社 · 摊位刊物1',-.669,1.162,0)
 F.item('漫潮社 · 摊位刊物0',-1.662,1.162,0)
 for(let i=0;i<3;i++)blockPoster(w,g,223.34+i*2.14,19.994,39.49,pi,i,1.847,3.674)
 // Rail-side photo corner with reflector, ring lamps and a tethered camera.
 const A=display(w,g,249.077,18,31.91,pi/2)
 A.box(0,2.428,-.156,9.67,4.819,.214,velour)
 A.block(0,-.156,9.678,.231)
 for(let i=-1;i<=1;i++){
  A.art(i*2.352,2.331,0,2.233,4.416,i+1)
  A.box(i*2.352+1.16,2.368,.024,.033,4.728,.072,peach,27)
 }
 for(let u of [-2.879,2.879,0]){
  const v=u?2.292:5.383,h=u?1.764:1.534
  const O=A.p(u,h,v),B=A.p(u,.827,v)
  g.rod(O,B,.024,black,6,6)
  for(let i=0;i<3;i++){
   let a=tau*i/3
   g.rod(B,A.p(u+.421*cos(a),.054,v+.421*sin(a)),.02,oxide,6,6)
  }
  A.block(u,v,.769,.769)
  if(u){
   g.tube(samples(28,t=>A.p(u+.446*cos(t*tau),h+.402*sin(t*tau),v+.097*sin(t*tau))),.035,glow,27,6,true)
  }else{
   A.box(0,h,v,.319,.176,.156,charcoal)
   A.box(0,h,v+.084,.201,.129,.026,soda,27)
   g.rod(A.p(0,h,v-.07),A.p(0,h,v-.347),.073,black,6,12,.105)
  }
 }
}
function rig(w,g){
 const F=display(w,g,centre,18,17.106),{p,box,block}=F
 for(let j=-1;j<6;j++){
  const z=j*5.763-9.811
  box(1.115,11.264,z,38.87,.432,.268,oxide)
  for(let n=-3;n<=3;n++){
   const u=n*5.401
   g.rod(p(u,11.317,z),p(u+.603,10.48,z),.091,black,6,6)
   g.rod(p(u,11.317,z),p(u-.603,10.48,z),.091,black,6,6)
  }
  box(1.115,10.474,z,38.81,.144,.297,silver)
  box(1.115,10.397,z,38.749,.061,.178,j%2?soda:peach,27)
  if(j<2)continue
  for(let k=0;k<8;k++){
   const r=k*4.416-14.321
   F.item('潮绘 · 灯架'+(k+j)%3,r,10.376,z,k%2?0:pi,1.064,83)
  }
 }
 lattice(g,p(-15.772,8.477,-1.477),p(16.594,8.477,-1.477))
 for(let i=-5;i<=5;i++){
  const u=i*2.938
  F.item('潮绘 · 灯架'+(i+6)%3,u,8.271,-1.461,pi-i*.068,1.141,82)
  g.rod(p(u,8.611,-1.477),p(u,11.531,-1.477),.031,silver,6,6)
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const X=(7.893+j*.764)*s,Z=3.466+j*2.117
   const Y=7.862-j*.271,r=1.911+j*.237
   const silk=(u,v)=>p(X+1.616*(u-.5)+.18*cos(6*v),Y+r*(v-.5)+.41*(v-1)*cos(u*pi),Z+.263*sin(5*u+v)+.428*(1-v))
   for(let m of [0,1])g.rod(silk(m,1),p(X+1.616*(m-.5),11.554,Z),.021,oxide,6,5)
   const offset=(j+1+(s<0?1:0))%3
   const n=16,k=10,start=g.k.length
   g.grid(n,k,silk,chalk,39)
   for(let q=0;q<=k;q++)for(let i=0;i<=n;i++){
    const m=start+q*(n+1)+i
    g.u[2*m]=(offset+.014+i/n*.972)/3
    g.u[2*m+1]=.201+.787*q/k
   }
  }
 }
 for(let s of [-1,1])for(let j=0;j<2;j++){
  const u=s*7.256,z=j*5.582-5.119
  for(let i=-1;i<=1;i++){
   const v=z+1.762*i
   const X=p(u,0,v)
   g.cyl(X.x,X.y+.066,X.z,.172,.093,charcoal,6,10,.106)
   g.cyl(X.x,X.y+.511,X.z,.028,.906,silver,6,6)
   g.cyl(X.x,X.y+.929,X.z,.048,.167,oxide,6,8)
  }
  box(u,.94,z,.033,.072,3.524,s>0?soda:peach)
  block(u,z,.216,3.672)
 }
 const D=display(w,g,216,18,37.327)
 D.box(0,3.73,0,5.951,1.031,.228,inkBlue)
 D.box(0,3.159,0,5.924,.072,.268,melon,27)
 D.sign('~3 潮绘祭|ARTIST ALLEY',0,3.733,.128,5.856,.942,'#ffe9a7','#28203c')
 D.way({code:'C4',title:'望海飞廊',sub:'Ocean link',tone:'ink',dir:'up'},0,3.731,-.127,4.151,.774,true)
 for(let s of [-1,1])D.box(s*2.841,7.863,0,.046,7.546,.046,silver)
}
export function tideFair(w,g){
 equipment(w)
 platform(w,g)
 dressing(w,g)
 fair(w,g)
 rig(w,g)
}
