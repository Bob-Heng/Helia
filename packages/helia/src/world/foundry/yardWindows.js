// The old railway lives on in the windows facing the turntable.
// Window coordinates run left to right, with the glass at z=0.
import {V,polar,samples,tau,pi,cos,sin,atan2} from '../../core/geo.js'
import {bicycle} from '../landscape/outdoors.js'
const teal=0x266355,green=0x487d73,red=0xc54925,rust=0x904025,ochre=0xd88629,ink=0x202c31,
 steel=0x495453,zinc=0x98a393,brass=0xd49d58,beech=0xcb935e,oak=0x864a30,stone=0xd7c29f,
 cream=0xf5e9c6,gold=0xe3b567,blue=0x175967,lamp=0xffd79a,coal=0x24353e
import {depotDisplays} from '../layout/foundryPlan.js'
function scenery(g,W,i,side){
 g.box(0,1.911,-1.583,W-.071,1.843,.079,[teal,green,blue,rust,ink][i],28)
 g.box(0,2.712,-.951,W-.057,.065,1.224,oak,4)
 g.box(0,2.663,-.633,W-.224,.029,.099,lamp,5)
 for(let s of [-1,1]){
  const x=s*(W/2-.096)
  g.box(x,1.907,-.902,.053,1.565,1.151,steel,6)
  g.box(x,1.633,-.046,.036,2.358,.064,brass,6)
  for(let y of [.532,2.581])g.box(x,y,.018,.075,.152,.034,teal,6)
 }
 g.box(0,1.077,-.126,W-.082,.097,.112,teal,6)
 g.box(0,1.103,-.069,W-.121,.016,.016,brass,6)
 for(let j=0;j<2;j++)g.box(0,2.416-.043*j,-1.52,W-.177,.014,.023,j?brass:cream,6)
}
function rotor(g,R,n,c){
 const at=(r,t,d=0)=>V(r*cos(t),r*sin(t),d)
 g.tube(samples(40,t=>at(R,t*tau)),.049*R,c,6,7,true)
 g.tube(samples(40,t=>at(.919*R,t*tau)),.046*R,brass,6,6,true)
 for(let j=0;j<n;j++){
  const t=tau*j/n
  g.rod(at(R*.035,t),at(R*.919,t+.05),.051*R,teal,6,6,.034*R)
  g.grid(5,2,(u,v)=>at(R*(.31+u*.576),t+.11+.19*u+v*(.356-.19*u),R*(.486-v)*.182),j%4===1?gold:green,6)
 }
 g.cyl(0,0,0,R*.05,R*.16,steel,6,7)
 g.rod(V(0,0,-R*.103),V(0,0,R*.089),.183*R,brass,6,18)
 g.rod(V(0,0,R*.09),V(0,0,R*.093),.122*R,ink,6,15)
}
function disc(g,x,y,z,r,d,c,k=6,n=20){
 const at=(a,h)=>V(x+r*cos(tau*a),y+r*sin(tau*a),z+h*d)
 g.grid(n,1,at,c,k,true)
 for(let i=0;i<n;i++)g.tri(V(x,y,z+d),at(i/n,1),at((i+1)/n,1),c,k)
}
function place(w,p,a,x,y,z,name,draw,spin){
 const part=w.chunk('park','机务段橱窗 · '+name,draw,{dist:54,dynamic:true})
 part.position.copy(V(p.x+cos(a)*x-sin(a)*z,y,p.z+sin(a)*x+cos(a)*z))
 part.rotation.order='YXZ';part.rotation.y=-a
 if(spin){const tick=t=>part.rotation.z=spin(t);tick(21);w.ticks.push(tick)}
 return part
}
// A little two-car electric passes a miniature of the adjacent sawtooth
// roof and tank. It moves at constant rail speed on straights and bends.
function layout(w,g,p,a,W){
 const R=.426,X=.608,D=4*X+tau*R,h=1.206,z=-.794
 const track=(v,e=0)=>{
  v=((v%D)+D)%D
  if(v<2*X)return [v-X,z+R+e,0]
  v-=2*X
  if(v<pi*R){let t=v/R;return [X+(R+e)*sin(t),z+(R+e)*cos(t),-t]}
  v-=pi*R
  if(v<2*X)return [X-v,z-R-e,-pi]
  let t=(v-2*X)/R
  return [-X-(R+e)*sin(t),z-(R+e)*cos(t),-pi-t]
 }
 g.box(0,h-.064,z,W-.24,.112,1.226,oak,4)
 g.box(0,h-.015,z,W-.267,.032,1.197,0x637f43,2)
 for(let j=0;j<82;j++){
  const [u,v,ang]=track(j*D/82)
  g.box(u,h+.012,v,.029,.021,.134,0x81553b,4,ang)
 }
 for(let e of [-.04,.04])g.tube(samples(108,t=>{
  const [u,v]=track(t*D,e);return V(u,h+.029,v)
 }),.009,zinc,6,5,true)
 // The model engine house.
 g.box(-.139,h+.119,z,.849,.234,.336,0xb85837,19)
 for(let j=0;j<5;j++){
  const x=-.481+j*.171
  g.box(x,h+.137,z+.173,.122,.113,.014,0x4d6661,1)
  g.box(x,h+.144,z+.186,.009,.123,.012,stone,6)
  g.box(x,h+.145,z+.182,.124,.009,.008,cream,6)
  g.box(x-.073,h+.276,z,.023,.117,.368,0xc4e2ce,6)
  const t=(u,v)=>V(x-.077+.171*u,h+.341-.114*u,z+.192*v)
  g.quad(t(0,-1),t(1,-1),t(1,1),t(0,1),j===3?zinc:blue,7)
  for(let s of [-1,1])g.tri(t(0,s),t(1,s),V(x-.077,h+.229,z+.192*s),red,19)
 }
 g.cyl(-.764,h+.324,z,.093,.482,green,6,15)
 for(let y of [.119,.258,.399,.527])g.ring(-.764,h+y,z,.093,.009,brass,6,16)
 g.cyl(-.764,h+.602,z,.128,.095,teal,6,16,.008)
 for(let j=0;j<8;j++){
  let q=.381+j*.054,v=z+sin(j*19)*.175
  g.cyl(q,h+.063,v,.02,.143,oak,4,5)
  g.ball(q,h+.203+j%2*.081,v,.081,.119,.079,[0x4f792b,0x93ad47,0xc9793a][j%3],9,7,4)
 }
 for(let j=0;j<2;j++){
  const unit=place(w,p,a,0,0,0,j?'拖车':'电车',b=>{
   b.box(0,.042,0,.284,.047,.117,ink,6)
   b.box(0,.087,0,.323,.068,.137,j?teal:red,6)
   b.box(0,.149,0,.322,.104,.139,cream,6)
   b.box(0,.204,0,.344,.025,.149,steel,6)
   b.box(-.034,.227,0,.112,.028,.104,zinc,6)
   for(let s of [-1,1]){
    for(let m=-2;m<=2;m++)b.box(m*.058,.155,.071*s,.047,.051,.007,m===1?lamp:blue,m===1?5:6)
    for(let i of [-1,1]){
     const v=s*.04
     b.rod(V(i*.103,.024,v-.014),V(i*.103,.024,v+.014),.021,steel,6,9)
    }
    b.box(s*.162,.153,0,.012,.06,.101,blue,6)
    b.box(s*.164,.087,0,.008,.024,.023,j?0xce2d0b:0xffce6f,5)
   }
  })
  const roll=t=>{
   const phase=t*.291+.264-j*.406
   // Use the chord through the two bogie centres to orient the body.
   const [f,b]=[track(phase-.103),track(phase+.103)]
   const x=(f[0]+b[0])*.5,z=(f[1]+b[1])*.5
   unit.position.set(p.x+cos(a)*x-sin(a)*z,h+.035,p.z+sin(a)*x+cos(a)*z)
   unit.rotation.y=-a-atan2(b[1]-f[1],b[0]-f[0])
  }
  roll(21);w.ticks.push(roll)
 }
}
function stand(g,u,v,H,r,c){
 g.box(u,1.145,v,2*r+.099,.057,.462,steel,6)
 for(let s of [-1,1]){
  g.rod(V(u+s*r*.879,1.174,v),V(u,H,v),.053,c,6,7,.039)
  g.cyl(u+s*r*.817,1.207,v,.098,.058,brass,6,8)
 }
 g.rod(V(u,H,v-.091),V(u,H,v+.399),.055,brass,6,16)
}
function turbine(w,g,p,a){
 stand(g,0,-.908,1.834,.631,green)
 place(w,p,a,0,1.834,-.617,'轮机模型',c=>rotor(c,.572,12,red),t=>.423*t+.23*sin(t*.981))
 disc(g,0,1.834,-.548,.091,.081,steel)
 disc(g,0,1.834,-.459,.046,.023,brass)
 g.box(0,1.242,-.331,.691,.127,.052,teal,6)
 g.sign('~10 南厂飞轮|FLYWHEEL   02',0,1.242,-.296,.689,.129,0,'#ecd7aa','#204c48')
}
function fittings(g,W,s){
 // Slotted drawers and graduated bezels in the old instrument shop.
 const c=s===1?red:teal
 for(let j=0;j<3;j++){
  let x=(j-1)*.615
  g.box(x,1.37,-.833,.593,.481,.72,oak,4)
  for(let y of [1.23,1.381,1.533]){
   g.box(x,y,-.455,.557,.128,.039,beech,4)
   g.box(x,y,-.426,.223,.082,.024,brass,6)
   g.box(x,y,-.412,.186,.043,.009,cream,28)
   for(let u of [-.215,.215])g.rod(V(x+u,y,-.448),V(x+u,y,-.367),.031,teal,6,8)
  }
  g.box(x,1.619,-.815,.608,.051,.781,brass,6)
  const h=j===1?1.994:1.901,r=j===1?.254:.197
  g.cyl(x,1.716,-.738,.037,.151,brass,6,8)
  g.cyl(x,1.659,-.738,.106,.057,c,6,9)
  disc(g,x,h,-.873,r+.03,.161,steel)
  disc(g,x,h,-.712,r+.021,.03,brass)
  disc(g,x,h,-.681,r,.027,cream,28)
  for(let k=0;k<=24;k++){
   const t=(-.228+k*.06)*pi
   const at=q=>V(x+cos(t)*r*q,h+sin(t)*r*q,-.648)
   g.rod(at(k%4===0?.69:.786),at(.899),.004,ink,6,4)
  }
  let t=.763+j*.96+s*.391
  g.rod(V(x-.034*cos(t),h-.034*sin(t),-.634),V(x+.881*r*cos(t),h+.881*r*sin(t),-.634),.013,red,6,5,.004)
  disc(g,x,h,-.643,.021,.026,ink)
 }
}
function lathe(w,g,p,a,s){
 const c=s<0?green:0x3c6172
 g.box(0,1.283,-.81,1.891,.321,.621,c,6)
 for(let i=0;i<2;i++){
  const u=i?.706:-.641
  g.box(u,1.682,-.781,i?.254:.414,.486,.473,c,6)
  g.box(u,1.933,-.781,i?.241:.451,.062,.491,steel,6)
  g.box(u,1.271,-.468,.359,.156,.051,ink,6)
  for(let j of [-1,0,1])disc(g,u+j*.094,1.274,-.435,.029,.027,j===-1?red:j===1?lamp:brass)
  g.rod(V(u,1.817,-.835),V(u+(i?-.298:.351),1.817,-.835),.152,steel,6,16)
 }
 g.rod(V(-.441,1.817,-.835),V(.561,1.817,-.835),.086,brass,6,15)
 for(let d of [-.991,-.661])g.box(0,1.466,d,2.028,.091,.11,zinc,6)
 g.rod(V(-.939,1.341,-.438),V(.943,1.341,-.438),.021,brass,6,9)
 g.box(.08,1.514,-.567,.366,.352,.637,c,6)
 g.rod(V(.077,1.504,-.29),V(.077,1.504,-.19),.024,steel,6,10)
 place(w,p,a,.077,1.504,-.198,'进给轮',b=>{
  b.tube(samples(24,t=>V(.141*cos(t*tau),.141*sin(t*tau),0)),.014,red,6,6,true)
  for(let j=0;j<3;j++)b.rod(V(),V(.132*cos(tau*j/3),.132*sin(tau*j/3),0),.014,brass,6,5)
  b.rod(V(.117,0,0),V(.117,0,.052),.021,ink,6,6)
 },t=>1.161*sin(.469*t+.63*s))
 for(let k=0;k<9;k++){
  const x=.203*(k-4),u=(k+8)%3
  g.box(x,2.174,-1.471,.133,.278,.103,0x623b21,4)
  g.box(x,2.189,-1.415,.105,.121,.016,[cream,red,teal][u],28)
 }
 g.box(0,2.019,-1.368,2.037,.066,.326,beech,4)
}
function speaker(g,x,y,z,W,H){
 g.box(x,y+H*.5,z,W,H,W*.798,oak,4)
 g.box(x,y+H*.5,z+.403*W,W*.903,H-.093,.043,ink,28)
 for(let j of [0,1]){
  const h=y+H*(j?.749:.324),r=W*(j?.201:.338),v=z+.423*W
  disc(g,x,h,v,r,.041,brass)
  disc(g,x,h,v+.037,r*.905,.021,coal)
  disc(g,x,h,v+.058,r*.662,.011,0x303334)
  disc(g,x,h,v+.069,r*.332,.013,zinc)
 }
}
function sound(w,g,p,a,side,W){
 const rings=[red,gold,blue,cream,green]
 if(side<0){
  g.box(0,1.423,-.807,2.077,.602,.709,oak,4)
  for(let j=-1;j<=1;j++){
   const x=j*.669
   g.box(x,1.422,-.453,.596,.525,.054,ink,6)
   for(let k=-7;k<=7;k++)g.box(x+k*.035,1.405,-.392+.006*cos(k),.024,.421,.428,rings[(k+2*j*j+8)%5],28)
   disc(g,x,2.122,-1.509,.291,.039,ink,28,28)
   disc(g,x,2.122,-1.459,.111,.016,rings[j+1],28,18)
   disc(g,x,2.122,-1.439,.017,.022,brass)
  }
  for(let j of [-1,1])speaker(g,j*.781,1.736,-.856,.398,.784)
  g.box(0,1.863,-.852,1.114,.258,.819,beech,4)
  g.box(0,1.917,-.421,1.02,.115,.062,steel,6)
  g.box(-.186,1.918,-.385,.497,.038,.029,lamp,5)
  for(let k=0;k<3;k++)disc(g,.162+k*.123,1.914,-.419,.037,.084,brass)
  g.cyl(-.082,2.017,-.851,.398,.039,ink,6,36)
  g.cyl(-.082,2.047,-.851,.127,.017,red,28,24)
  g.cyl(-.082,2.063,-.851,.029,.054,brass,6,12)
  g.cyl(.428,2.049,-1.163,.076,.179,ink,6,9)
  g.rod(V(.428,2.145,-1.161),V(.211,2.104,-.668),.018,zinc,6,8)
  g.box(.206,2.083,-.65,.058,.063,.097,gold,6)
 }else{
  for(let k of [-1,1]){
   speaker(g,k*.72,1.119,-.814,.613,1.309)
   g.box(0,1.79+k*.291,-.68,.613,.582,.449,teal,6)
   disc(g,0,1.79+k*.291,-.454,.234,.054,brass)
   disc(g,0,1.79+k*.291,-.397,.204,.029,ink)
   for(let u of [-1,1])disc(g,u*.104,1.79+k*.291,-.36,.079,.037,red)
  }
 }
}
function cycles(g,s){
 const color=s<0?red:ochre
 // The commuter bicycle is hung on the pitch of the two steel brackets.
 // Bounding the workstand keeps both grips behind the display glass.
 g.box(0,1.147,-.791,2.079,.058,.444,beech,4)
 for(let k of [-1,1]){
  let u=.521*k
  g.box(u,1.197,-.79,.211,.086,.284,steel,6)
  g.rod(V(u,1.21,-.931),V(u,1.53,-.821),.021,brass,6,6)
 }
 const pos=g.p.length
 let N=g.n.length
 bicycle(g,color)
 for(let i=pos;i<g.p.length;i+=3){
  const [x,y,z]=[g.p[i],g.p[i+1],g.p[i+2]]
  g.p[i]=s*z*.951;g.p[i+1]=1.219+y*.951;g.p[i+2]=-.79-s*x*.951
 }
 for(let i=N;i<g.n.length;i+=3){
  const x=g.n[i]
  g.n[i]=s*g.n[i+2];g.n[i+2]=-s*x
 }
 for(let j=0;j<4;j++){
  const u=(j-1.5)*.342
  g.cyl(u,1.217,-.282,.043,.191,cream,6,8)
  g.cyl(u,1.313,-.282,.048,.047,color,6,9)
  g.cyl(u,1.353,-.282,.021,.038,coal,6,7)
 }
}
export function yardWindows(w){
 for(const {p:o,a,span,depot} of w.retailers){
  if(!depot)continue
  const W=span*.5-.97
  for(let side of [-1,1]){
   const u=side*(span*.25+.43),p=polar(o,u,a)
   const mesh=w.chunk('park','机务段橱窗 · '+depot+' / '+side,g=>{
    scenery(g,W,depotDisplays.indexOf(depot),side)
    if(depot===36&&side===1)layout(w,g,p,a,W)
    else if(depot===36)turbine(w,g,p,a)
    else if(depot===14)fittings(g,W,side)
    else if(depot===15)cycles(g,side)
    else if(depot===66)lathe(w,g,p,a,side)
    else sound(w,g,p,a,side,W)
   },{dist:73})
   // Static visibility tests use absolute bounding spheres. Bake the
   // cabinet transform, retaining local coordinates only on moving parts.
   mesh.geometry.rotateY(-a)
   mesh.geometry.translate(p.x,p.y,p.z)
   mesh.geometry.computeBoundingSphere()
  }
 }
}
