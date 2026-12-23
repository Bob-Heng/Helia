import {roofKits,roof} from '../architecture/roofworks.js'
import {V,P,polar,rng,lerp,path,samples,S,white,cream,brass,pine,leaf,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
import {commerce} from '../layout/sites.js'
const metal=0x596162,brushed=0xb3a78f,copper=0xb38249,timber=0x98643b,ink=0x313433,seal=0x191c22,slate=0x343d46,walnut=0x5e3e2b
function canopy(g){
 for(let s of [-1,1]){
  g.rod(V(.99*s,.137,.188),V(.99*s,2.9,.188),.027,copper,6,7)
  for(let h of [.232,2.831]){
   g.rod(V(.99*s,h,.082),V(.99*s,h,.204),.032,copper,6,8)
   g.box(.99*s,h,.147,.078,.212,.054,brushed,6)
  }
  g.box(s*.823,.16,.017,.14,.267,.032,metal,6)
  g.box(s*.764,.164,.024,.012,.278,.052,copper,6)
  for(let y of [.091,.163,.244]){
   for(let x of [.8,.874])g.rod(V(s*x,y,.029),V(s*x,y,.043),.007,brushed,6,6)
  }
  // Perforated fanlight and timber soffit.
  for(let i=0;i<6;i++)g.box(s*(.073+i*.146),3.115,.011,.083,.217,.161,walnut,4)
 }
 g.box(0,.021,.218,1.99,.043,.267,brushed,6)
 for(let j=0;j<5;j++)g.box(0,.043,.116+.042*j,1.88,.009,.011,metal,6)
 for(let j=0;j<2;j++)g.box(0,3.228+j*.082,.061,1.96,.054,.189,j===0?ink:copper,6)
}
function wallbox(g,style){
 const bg=[walnut,metal,ink][style]
 for(let i=0;i<3;i++){
  const x=(i-1)*.242
  g.box(x,0,.109,.163,1.078,.173,bg,6)
  g.box(x,.066,.198,.146,.764,.026,0xffd2a1,27)
  for(let z of [.213,.231])for(let k of [-1,1])g.box(x+.071*k,.066,z,.015,.775,.012,copper,6)
  for(let y of [-.449,-.332,.465,.524])g.box(x,y,.121,.195,.032,.217,brushed,6)
  for(let j=0;j<4;j++)g.box(x,-.196+.174*j,.226,.172,.013,.039,bg,6)
 }
 g.box(0,0,.038,.812,1.14,.071,bg,6)
 for(let j of [-1,1]){
  g.box(0,j*.581,.146,.834,.072,.294,copper,6)
  g.box(0,j*.632,.148,.741,.042,.237,bg,6)
 }
}
function vent(g){
 for(let s of [-1,1])g.box(s*.063,0,0,.009,.028,1.29,brushed,6)
 g.box(0,-.002,0,.121,.021,1.291,0x282921,6)
 for(let j=0;j<28;j++)g.box(0,.012,(j-13.5)*.046,.129,.017,.016,metal,6)
}
function fan(g){
 g.box(0,.073,0,2.18,.147,2.06,slate,6)
 g.box(0,.758,0,2.07,1.274,1.95,0xbbbcb1,6)
 for(let s of [-1,1]){
  g.box(s*1.039,.81,.098,.071,.92,1.313,0x4f5350,6)
  for(let j=0;j<8;j++)g.box(s*1.096,.41+.103*j,.098,.106,.026,1.34,brushed,6)
 }
 g.cyl(0,1.382,0,.869,.118,0x595b53,6,22)
 g.cyl(0,1.439,0,.734,.022,seal,6,24)
 for(let i=0;i<5;i++){
  g.ring(0,1.494,0,.185+.13*i,.014,brushed,6,20,1,4)
  let p=polar(V(0,1.521,0),.767,i*tau/5)
  g.rod(p,V(0,1.532,0),.024,metal,6,4)
 }
 g.cyl(0,1.517,0,.147,.067,metal,6,14)
}
function pv(g){
 const at=(x,z)=>V(x,.706-.284*z,z)
 for(let j=0;j<5;j++)for(let i=0;i<2;i++){
  let l=j*1.053-2.625,b=i*1.022-1.02
  g.quad(at(l,b),at(l+1.019,b),at(l+1.019,b+1.003),at(l,b+1.003),i===0?0x244579:0x315175,7)
 }
 for(let j=0;j<=5;j++){
  const x=(j-2.5)*1.053
  g.rod(at(x,-1.04),at(x,1.04),.034,brushed,6,5)
 }
 for(let z of [-1.046,0,1.046])g.rod(at(-2.63,z),at(2.63,z),.034,brushed,6,5)
 // Fine inter-cell traces. A single mesh is shared by the roof fields.
 for(let i=0;i<5;i++)for(let j=1;j<=5;j++){
  const x=i*1.053-2.625+1.019*j/6
  g.quad(P(at(x,-1.02),0,.004,0),P(at(x,1.013),0,.004,0),P(at(x+.007,1.013),0,.004,0),P(at(x+.007,-1.02),0,.004,0),0x80878b,6)
 }
 for(let j=-5;j<=5;j++)if(j){
  const z=.17*j
  g.quad(P(at(-2.601,z),0,.005,0),P(at(2.604,z),0,.005,0),P(at(2.604,z+.007),0,.005,0),P(at(-2.601,z+.007),0,.005,0),0x687577,6)
 }
 for(let x of [-1.96,1.96]){
  g.rod(V(x,.145,.77),at(x,-.609),.037,metal,6,5)
  for(let z of [-.77,.77])g.rod(V(x,0,z),at(x,z),.06,metal,6,5)
  g.box(x,.059,0,.343,.16,2.01,0x908975,20)
 }
}
function glassHouse(g){
 const h=3.07
 g.box(0,.19,0,10.24,.38,5.188,0x817765,20)
 for(let s of [-1,1]){
  g.box(0,.59,1.586*s,9.71,.7,1.42,0x7e5941,4)
  g.box(0,.963,1.586*s,9.44,.074,1.33,0x55733e,2)
  g.quad(V(-5,.17,s*2.453),V(5,.17,s*2.453),V(5,h,s*2.453),V(-5,h,s*2.453),0x84a49e,25)
  g.quad(V(-5,h,s*2.453),V(5,h,s*2.453),V(5,h+1.58,0),V(-5,h+1.58,0),0x9ac6bd,25)
  g.tri(V(5*s,h,-2.45),V(5*s,h,2.45),V(5*s,h+1.58,0),0x73a59d,25)
  for(let k of [-1,1])g.box(5*s,h*.51,k*1.55,.079,3.02,1.84,0xa6c7b8,25)
  for(let k=0;k<=8;k++){
   let x=1.25*k-5
   g.box(x,h*.5,2.487*s,.108,h,.104,0xc6c8b5,6)
   g.rod(V(x,h,2.487*s),V(x,h+1.625,0),.072,0xb7c2ae,6,6)
  }
  for(let y of [h*.46,h])g.box(0,y,2.491*s,10.26,.126,.148,metal,6)
 }
 g.box(0,h+1.635,0,10.45,.128,.214,0xf2e6cf,6)
}
export function fixtures(w){
 w.template('门首五金',canopy);w.template('排水槽',vent)
 for(let j=0;j<3;j++)w.template('廊壁灯 '+j,g=>wallbox(g,j))
 w.template('屋面 · 风机',fan);w.template('屋面 · 集热',pv);w.template('屋面 · 温室',glassHouse)
 const r=rng(49337)
 for(let {p,a,span,style,indoor,kind,walk,index,height} of w.retailers){
  let c=shopFrame(null,p,a)
  if(height>4.91)w.instance(indoor?'concourse':'park','门首五金',p.x,p.y+.073,p.z,1,-a,{dist:31})
  if(indoor)continue
  if(['heritage','deco','fig','port','works'].includes(style)&&index%2===0&&height>4.3){
   let q=c.map(span*.5-.31,2.62,.294)
   w.instance('park','廊壁灯 '+index%3,q.x,q.y,q.z,.722,-a,{dist:59})
  }
  for(let s of [-1,1]){
   let q=c.map(s*span*.341,.088,.49)
   w.instance('park','排水槽',q.x,q.y,q.z,1,-a+pi/2,{dist:26})
  }
 }
 // Roof equipment tells the difference between the old blocks and a new office deck.
 for(let s of w.districts){
  if(!s.W||!s.D||!['timber','garden','terrace','amber','brick','glass','tower','fair','salt'].includes(s.T))continue
  let c=shopFrame(null,V(s.x,s.H+.298,s.z),s.angle)
  let home=['timber','garden','terrace'].includes(s.T)
  for(let j of [-1,1]){
   let p=c.map(.123*j*s.W,0,-.333*s.D)
   w.instance('park','屋面 · 风机',p.x,p.y,p.z,r(.573,.984),-s.angle,{dist:331})
  }
  if(s.W>14&&s.D>11){
   for(let j=0;j<floor((s.W*.48)/5.57);j++){
    let p=c.map(-.24*s.W+2.75+j*5.57,0,.373*s.D)
    w.instance('park','屋面 · 集热',p.x,p.y,p.z,1,-s.angle,{dist:542})
   }
  }
  if(home&&s.W>15)for(let j=-3;j<=3;j++){
   let p=c.map(j*s.W*.12,0,s.D*.464)
   w.instance('park','shrub',p.x,p.y,p.z,r(1.3,2.19),j,{dist:340})
  }
 }
 roofKits(w)
 for(let s of commerce)roof(w,s)
}
