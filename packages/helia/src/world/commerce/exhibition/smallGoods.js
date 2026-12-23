import {V,P,pi,tau,sin,cos,mix,min,max,abs,round,floor,samples,tint,rng} from '../../../core/geo.js'
import {display} from './printMarket.js'
import {shopFrame,slab,roundRect,bead,circle,glow,black,oak,brass,pale,chalk,cream} from '../retailKit.js'
const ink=0x26363b, porcelain=0xf1e9d3,gold=0xc39857,ebony=0x553931,jade=0x38645c
const colours=[0xb5885c,0x396361,0xbd6b53,0x34475a,0xe2b368,0x839f8d,0xd9b894,0xcbd8ca]
const spices=[0x964a32,0xcf8945,0x706840,0x53462c,0xb76641,0x92534b]
// All products share one local datum with the counter top. Keep the close
// meshes instanced across floors and cull individual collections at a distance.
function books(w,g,i){
 const r=rng(7564+i),F=display(w,g,0,0,0)
 const paper=0xe3d7b8
 let a=-.599
 for(let j=0;j<27;j++){
  const d=r(.025,.063),c=colours[floor(r(0,8))],h=r(.241,.336)
  let x=a+d/2
  if(a>.584)break
  a+=d+.004
  const z=r(-.016,.018)
  F.box(x,h*.5,z,d,h,.216,c,13)
  F.box(x,h+.001,z+.005,d-.009,.004,.166,paper)
  F.box(x,h-.031,z+.111,d-.011,.015,.004,gold)
  F.box(x,.037,z+.111,d-.009,.029,.005,j%2?paper:ink)
  for(let k=0;k<4;k++)F.box(x,h-.071-.018*k,z+.111,d*.39,.008,.004,j%2?paper:ink)
 }
 for(let j=0;j<2;j++){
  const x=(j-.5)*.5+(i%2?.102:-.076)
  F.box(x,.145,.155,.211,.284,.036,paper)
  F.cover(x,.146,.176,.206,.281,(i*3+5*j)%12)
  F.box(x,.026,.188,.138,.015,.018,gold)
 }
}
function vessel(g,x,z,h,r,c,u=0,k=23){
 const profile=[[0,.63],[.04,.7],[.074,.651],[.351,.989],[.58,1],[.76,.769],[.868,.396],[.972,.343],[1,.413],[.977,.31],[.873,.268],[.556,.146]]
 const shape=(t,v,i,j)=>V(x+r*profile[j][1]*cos(t*tau),u+profile[j][0]*h,z+r*profile[j][1]*sin(t*tau))
 g.grid(14,profile.length-1,shape,(t,v,i,j)=>j===8?gold:j>9?tint(c,.63):c,k,true)
 g.ring(x,u+.352*h,z,r,.005,gold,6,16,1,4)
}
function pots(w,g,i){
 for(let j=-2;j<=2;j++){
  let x=j*.24,z=.046*cos(j*2.44),k=abs(j+i)%5
  let h=.251+.12*cos(j-i),c=[0x608982,0xe9e1cd,0x385d6f,0xd6a974,0x6b9494][k]
  vessel(g,x,z,h,.091+.017*cos(k),c)
 }
}
function watch(w,g,i){
 const f=display(w,g,0,0,0),{p,box}=f
 const hands=[ink,0x46635f,0xb28764,0xefe4cf]
 for(let j=-2;j<=2;j++){
  let u=.226*j,o=.128+.037*sin(i+j)
  box(u,o*.5,0,.194,o,.243,j%2?ink:porcelain,23)
  const c=hands[(i+j+4)%4]
  const origin=(x,y,z)=>p(u+x,.119+o+.766*y+.643*z,-.643*y+.766*z)
  const arm=(a,b,r,c)=>g.rod(origin(...a),origin(...b),r,c,6,8)
  g.tube(samples(28,t=>origin(0,.079*sin(tau*t),.055*cos(tau*t))),.014,c,28,6,true)
  g.rod(origin(0,0,.054),origin(0,0,.073),.041,gold,6,24)
  g.rod(origin(0,0,.073),origin(0,0,.076),.035,j%2?chalk:ink,6,22)
  for(let h of [i+5,1.762]){
   let a=tau*h/12
   arm([0,0,.077],[.026*cos(a),.026*sin(a),.077],.002,gold)
  }
  for(let h=0;h<12;h++){
   let a=tau*h/12
   arm([.028*cos(a),.028*sin(a),.077],[.032*cos(a),.032*sin(a),.077],.00091,gold)
  }
  box(u,.047,.122,.101,.064,.007,pale)
 }
}
function patisserie(w,g,i){
 const F=display(w,g,0,0,0)
 F.box(0,.023,0,1.169,.042,.297,porcelain,23)
 for(let j=-3;j<=3;j++){
  let a=(i+j+8)%4,x=j*.159
  let c=[0xdf8647,0x964f3d,0xc0cd80,0xe7b56d][a]
  if(a<2){
   g.cyl(x,.081,0,.064,.077,0x9d542f,4,14,.058)
   g.cyl(x,.121,0,.061,.027,c,13,14,.056)
   for(let k=0;k<5;k++)g.ball(x+.038*sin(k*1.257),.149,.038*cos(k*1.257),.021,.029,.023,cream,13,8,4)
   g.ball(x,.158,0,.024,.022,.025,0xc23026,13,9,5)
  }else{
   for(let k=0;k<3;k++){
    const y=.067+.042*k
    g.ball(x,y,0,.064,.024,.059,c,13,9,5)
    g.cyl(x,y+.016,0,.056,.011,chalk,13,9)
   }
  }
 }
}
function tea(w,g,i){
 let [cup,clay]=[[porcelain,0x985337],[0x467169,0x584f38],[0xc7bfa6,0x718b81]][i]
 const f=display(w,g,0,0,0)
 f.box(0,.023,0,1.168,.044,.318,ebony,4)
 for(let j of [-2,-1,1,2]){
  const x=j*.23
  g.cyl(x,.061,.063,.089,.034,cup,23,14,.094)
  g.cyl(x,.118,.063,.04,.083,cup,23,16,.066)
  g.cyl(x,.158,.063,.059,.004,0x9a612f,13,16)
  g.ring(x,.158,.063,.064,.004,gold,6,16,1,4)
 }
 g.ball(0,.156,0,.122,.116,.112,clay,13,16,8)
 g.cyl(0,.255,0,.077,.044,clay,13,14,.034)
 g.cyl(0,.283,0,.021,.032,gold,6,8)
 g.rod(V(.081,.151,0),V(.181,.241,0),.031,clay,13,9,.018)
 g.tube(samples(17,t=>V(-.089-.081*sin(pi*t),.165+.058*cos(pi*t),0)),.013,clay,13,7)
}
function bottle(w,g,i){
 const f=display(w,g,0,0,0)
 for(let j=-4;j<=4;j++){
  const u=.132*j,z=.066*sin(j),c=colours[(i+j+8)%8],h=.133+.043*cos(2*j+1)
  f.box(u,h/2,z,.101,h,.079,c,6)
  f.box(u,h/2,z+.042,.079,h*.64,.009,chalk,13)
  f.box(u,h/2+.009,z+.049,.047,h*.061,.006,ink)
  f.box(u,h/2-.011,z+.049,.032,h*.04,.006,ink)
  g.cyl(u,h+.021,z,.021,.043,gold,6,12)
  g.cyl(u,h+.065,z,.035,.046,j%2?ebony:ink,6,10)
 }
}
function bag(w,g,i){
 for(let j of [-1,0,1]){
  const x=j*.393,c=colours[(2*i+j+3)%8]
  const outer=roundRect(x-.172,x+.172,-.108,.108,.053)
  slab(g,.226,outer,[],tint(c,.929),28,.223,c,28,c)
  for(let h of [.021,.186,.229])bead(g,outer,h,.004,tint(c,.69),28,4)
  for(let s of [-1,1])g.tube(samples(22,u=>V(x+.092*cos(u*pi),.218+.134*sin(pi*u),s*.095)),.009,ebony,28,6)
  g.box(x,.154,.111,.081,.087,.021,c,28)
  g.box(x,.146,.126,.045,.032,.013,gold,6)
 }
}
function market(w,g,i){
 const r=rng(2121+i)
 for(let j=-1;j<=1;j++){
  let x=j*.397
  g.cyl(x,.056,0,.142,.107,0x905934,4,12,.167)
  for(let k=0;k<4;k++)g.ring(x,.018+.032*k,0,.146+.007*k,.008,k%2?oak:pale,4,14,1,4)
  const c=[0xf0b538,0xc04c24,0x829639][(j+i+3)%3]
  for(let k=0;k<7;k++){
   let X=x+.098*sin(k*pi/3),Z=.098*cos(k*pi/3)
   if(k===6){X=x;Z=0}
   g.ball(X,k===6?.154:.121,Z,.051,.058,.053,tint(c,r(.83,1.18)),13,8,6)
   g.rod(V(X,.17,Z),V(X+.017,.211,Z+.014),.004,ebony,4,4)
  }
 }
}
function speaker(w,g,i){
 const f=display(w,g,0,0,0)
 for(let j of [-1,1]){
  const x=j*.391
  f.box(x,.193,0,.292,.38,.278,i%2?ink:ebony,4)
  f.box(x,.198,.137,.267,.354,.021,ink,28)
  for(let k=0;k<2;k++){
   const h=.128+.169*k,r=k?.051:.084
   g.rod(V(x,h,.143),V(x,h,.164),r,gold,6,18)
   g.rod(V(x,h,.163),V(x,h,.189),r*.893,black,6,18,r*.54)
  }
 }
 f.box(0,.069,0,.424,.133,.263,ink,6)
 f.box(0,.066,.131,.405,.109,.018,0x888378,6)
 for(let j of [-1,1])g.rod(f.p(j*.14,.064,.123),f.p(j*.14,.064,.167),.034,chalk,6,14)
 f.box(0,.057,.146,.136,.042,.018,0x619f92,27)
}
function photo(w,g,i){
 const f=display(w,g,0,0,0)
 for(let j=-1;j<=1;j++){
  const x=j*.393,h=j===0?.091:.032
  f.box(x,h*.5,0,.331,h,.253,i===2?jade:gold,6)
  f.box(x,h+.084,0,.231,.152,.083,ink,28)
  f.box(x,h+.148,0,.237,.041,.093,0xbabbb3,6)
  f.box(x-.051,h+.175,0,.072,.044,.063,black,6)
  g.cyl(x+.084,h+.181,0,.031,.021,ink,6,10)
  for(let [d,r,c] of [[.093,.063,ink],[.1,.061,gold],[.127,.058,black],[.136,.052,ink],[.145,.041,0x37697a]]){
   g.rod(f.p(x,h+.077,d-.022),f.p(x,h+.077,d),r,c,6,18)
  }
 }
}
function nursery(w,g,i){
 for(let j=0;j<4;j++){
  const r=rng(2181+i*17+j),x=(j-1.5)*.304
  const h=r(.112,.169)
  g.cyl(x,h*.5,0,.077,h,j%2?0xbc6e48:porcelain,13,12,.101)
  g.cyl(x,h,0,.088,.014,ebony,13,12)
  for(let k=0;k<13;k++){
   const a=k*2.399+r(0,.17),H=r(.161,.328),R=r(.041,.138)
   g.grid(5,2,(t,v)=>{
    let l=(v-.5)*.074*sin(pi*t),d=t*R
    return V(x+cos(a)*d-sin(a)*l,h+.734*H*t+.353*H*sin(2.461*t)-.019*abs(v-.5),sin(a)*d+cos(a)*l)
   },tint([0x547c42,0x286944,0x778846][i],r(.832,1.254)),9)
  }
 }
}
function lamp(w,g,i){
 for(let j=-1;j<=1;j++){
  let x=.378*j,h=.237+.072*sin(i*2+j)
  g.cyl(x,.019,0,.093,.038,ink,6,16,.081)
  g.cyl(x,h*.5,0,.012,h,gold,6,8)
  g.cyl(x,h,0,.143,.17,j%2?glow:cream,27,16,.076)
  for(let s of [-1,1])g.ring(x,h+s*.082,0,s<0?.144:.077,.005,brass,6,16,1,4)
 }
}
export const stands=['书系','青瓷','腕表','甜点','茶器','香水','提袋','鲜果','音响','相机','花草','台灯']
export function stills(w){
 for(let [k,draw] of [books,pots,watch,patisserie,tea,bottle,bag,market,speaker,photo,nursery,lamp].entries())
 for(let i=0;i<3;i++)w.template('港艺 · '+stands[k]+i,g=>draw(w,g,i))
}
export function merchandise(F,id,u,h,v,i,r=0,s=1){
 F.item('港艺 · '+stands[id]+Math.abs(i)%3,u,h,v,r,s,id===6||id===10?41:27)
}
