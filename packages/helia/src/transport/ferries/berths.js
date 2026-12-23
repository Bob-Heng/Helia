import {V,P,lerp,abs,clamp,mix,sin,cos,pi,tau,polar,samples,min,max,round} from '../../core/geo.js'
import {guard} from '../../world/architecture/deck.js'

// One survey for the shipwrights, shore furniture, visitors and camera collision.
// The south edge is not parallel to the grid. The two gangways there use the
// actual equations of the granite capstones rather than an averaged shoreline.
const iron=0x303739,steel=0x888679,white=0xddd6bc,brass=0xa27241,orange=0xdb6134
export const pierHeight=-.716
export const berths=[[-560,-114,-1],[-477,-94,1],[-624,169,1],[-457,145,-1]].map(([x,z,s],i)=>{
 const Z=z+7.61*s
 const bankX=x+7
 const margin=[-132,-79,195-(bankX+638)*2/188,126-(bankX+470)*16/84][i]
 const toe=V(x+4,pierHeight,Z+s*1.132),head=V(bankX,0,margin+s*(i===3?1.08:.503))
 return {x,z,s,i,Z,toe,head,margin,half:1.576}
})
export const jettyOpening=(x,z,pad=0)=>berths.some(({head})=>abs(head.x-x)<2.12+pad&&abs(head.z-z)<1.61+pad)
export function jettyHeight(x,z,h){
 if(x> -430||x< -646||h>0||h<pierHeight-.02)return null
 for(const b of berths){
  if(abs(x-b.x)>17.59||abs(z-b.Z)>22.63)continue
  // Short crossfall at the hinge overlaps the pontoon by 24 cm.
  const f=(z-b.toe.z)/(b.head.z-b.toe.z)
  if(f>=-.025&&f<=1.07&&abs(x-mix(b.toe.x,b.head.x,clamp(f)))<b.half-.363){
   const y=mix(pierHeight,0,clamp(f))
   if(abs(h-y)<.301)return y
  }
  if(abs(h-pierHeight)<.29&&abs(x-b.x)<16.527&&abs(z-b.Z)<1.123)return pierHeight
 }
 return null
}
export function buoy(g,p,a=0){
 // Vertically mounted, four retro-reflective tapes. Centre stays open.
 const M=(u,v,w=0)=>P(p,u*cos(a)-w*sin(a),v,u*sin(a)+w*cos(a))
 const at=(t,r=.309)=>M(r*cos(t*tau),r*sin(t*tau))
 for(let i=0;i<4;i++){
  const k=i/4
  g.tube(samples(9,t=>at(k+t*.203)),.082,orange,16,7)
  g.tube(samples(3,t=>at(k+.203+t*.047)),.085,white,0,7)
  g.tube(samples(9,t=>at(k+.225+t*.25,.384+.037*sin(pi*t))),.014,0xe1bc7f,4,5)
 }
 for(let s of [-1,1]){
  g.rod(M(.217*s,-.309,-.088),M(.217*s,-.309,.121),.025,steel,6,6)
  g.rod(M(.217*s,-.313,-.104),M(.217*s,.138,-.104),.024,iron,6,6)
 }
 g.rod(M(-.321,.02,-.104),M(.321,.02,-.104),.035,iron,6,6)
}
export function link(g,b){
 const {head,toe,half,x,z,s,Z}=b
 const A=P(toe,0,.031,0),B=P(head,0,.104,0)
 const span=(v,u,h=0)=>P(lerp(A,B,v),u,h,0)
 const steps=round(A.distanceTo(B)/.326)
 for(let j=0;j<steps;j++){
  const t=j/steps,t1=(j+.973)/steps
  g.quad(span(t,-half),span(t1,-half),span(t1,half),span(t,half),[0xae8052,0xb48651,0xae7a4f,0xa8734a][j%4],4)
  g.rod(span(t,-half),span(t,half),.024,steel,6,5)
 }
 g.grid(1,1,(u,v)=>span(v,(u-.5)*half*2,-.14),iron,6)
 for(let side of [-1,1]){
  const d=half*side,a=span(0,d),c=span(1,d)
  guard(g,a,c,iron,brass)
  g.rod(P(a,0,-.07,0),P(c,0,-.07,0),.174,steel,6,6)
  g.rod(P(a,-side*.128,.113,0),P(c,-side*.128,.113,0),.036,0xffdd93,27,6)
  for(let t of [0,1])g.rod(span(t,d-.112*side,.043),span(t,d+.112*side,.043),.138,brass,6,12)
 }
 g.box(head.x,.064,head.z,3.24,.11,.267,steel,6)
 const y=pierHeight
 for(let side of [-1,1]){
  guard(g,V(x+16.91*side,y,Z-1.276),V(x+16.91*side,y,Z+1.276),iron,steel)
  g.box(x,y-.41,Z+1.362*side,34.16,.39,.103,iron,6)
  g.box(x,y-.17,Z+1.338*side,34.025,.113,.171,brass,6)
  for(let i=-2;i<=2;i++){
   let u=i*6.67
   if(u===0||side===s&&i===1)continue
   let p=V(x+u,y-.421,Z+side*1.592)
   g.tube(samples(20,t=>P(p,.362*cos(t*tau),.362*sin(t*tau),0)),.113,0x24292b,6,8,true)
   for(let j of [-1,1])g.rod(P(p,.19*j,.217,0),P(p,.19*j,.459,-.318*side),.032,steel,6,5)
  }
 }
 // At rest the barge is secured to cleats on the working side of the float.
 // Keep lines, rails and handrails away from the public walking surface.
 for(let side of [-1,1]){
  const start=V(x+side*17,1.647,z+s*2.777),end=V(x+side*13.327,y+.294,Z-s*1.141)
  g.cyl(start.x,start.y+.172,start.z,.103,.341,iron,6,10)
  g.cyl(start.x,start.y+.359,start.z,.178,.065,brass,6,10)
  g.cyl(end.x,y+.133,end.z,.127,.281,iron,6,10)
  g.box(end.x,y+.281,end.z,.732,.128,.197,iron,6)
  for(let r of [-.038,.038])g.tube(samples(21,t=>P(lerp(start,end,t),r,.209*(1-t)-.405*sin(pi*t),r*.636)),.033,0xc8af76,4,6)
  g.tube(samples(45,t=>P(end,sin(tau*2*t)*.214,.03*t,cos(tau*2*t)*.131)),.031,0xd4bb81,4,6)
  for(let i=0;i<8;i++){
   const x1=x+side*(1.833+i*1.783)
   g.box(x1,y+.005,Z-s*1.132,1.209,.051,.083,0xeec679,6)
  }
  const t=side<0?-10.292:10.288
  const p=V(x+t,y,Z+s*1.257)
  g.cyl(p.x,p.y+.613,p.z,.078,1.226,iron,6,9)
  g.cyl(p.x,p.y+1.266,p.z,.12,.126,0xffdc91,27,10)
  buoy(g,P(p,0,.783,-s*.172),s>0?pi:0)
 }
 // Intake louvers, visible cabin lights, a proper mast and wheelhouse air horn.
 for(let k of [-1,1]){
  let sign=b.i%2?-1:1
  let X=x-7*sign
  for(let j=-2;j<=2;j++){
   g.box(X+2.23*j,3.386,z+3.966*k,1.437,.042,.059,0xf7cf8c,27)
   g.box(X+2.23*j,2.806,z+3.783*k,1.051,.363,.069,iron,6)
   for(let d=0;d<4;d++)g.box(X+2.23*j,2.696+.08*d,z+3.852*k,1.172,.041,.082,steel,6)
  }
  g.box(X-3.721,5.011,z+k*1.44,2.357,.572,1.553,steel,6)
  g.cyl(X-3.721,5.321,z+k*1.44,.537,.096,iron,6,14)
  for(let j=-1;j<=1;j++)g.box(X-3.721,5.389,z+k*1.44+j*.181,.856,.034,.05,white,6)
  g.rod(V(X,7.912,z),V(X-2.51,4.723,z+k*3.537),.019,steel,6,5)
  g.rod(V(X,7.912,z),V(X+2.51,4.723,z+k*3.537),.019,steel,6,5)
  g.cyl(X,7.152,z+.845*k,.123,.204,k<0?0xeb5e38:0x6da282,5,8)
  g.rod(V(X+.23,5.002,z+2.497*k),V(X+1.078,5.002,z+2.497*k),.071,white,6,10,.21)
  g.box(X+.574,4.839,z+2.497*k,.1,.251,.083,steel,6)
 }
 // Antifouling band, sacrificial rub rail and belted service tyres.
 const hull=(a,h,delta=0)=>{
  const v=(h+2.43)/3.98
  return V(x+(20+2*v+delta)*cos(a),h,z+(4.46+1.34*v+delta)*sin(a))
 }
 for(let [y,c,r] of [[-1.36,iron,.107],[-.759,0xa86c41,.04],[1.453,iron,.093],[1.582,0xd2aa67,.056]])
  g.tube(samples(84,t=>hull(t*tau,y,.025)),r,c,6,6,true)
 for(let side of [-1,1]){
  const m=(d,h,r=0)=>hull(side*(pi/2+d),h,r)
  for(let j=-9;j<=9;j++){
   let p=m(.14*j,1.389,.017),q=m(.14*j,-1.58,.017)
   g.rod(p,q,.018,0x844929,6,5)
   for(let h of [1.371,.107]){
    let a=m(.14*j,h,.046);g.ball(a.x,a.y,a.z,.034,.034,.034,brass,6,6,4)
   }
  }
  for(let d of [-1,1]){
   // A draft scale that bends around the cutwater.
   for(let j=0;j<12;j++){
    const p=m(.917*d,-1.528+j*.146,.051)
    g.rod(p,m((.917+(j%2?.016:.034))*d,p.y,.051),.025,white,6,5)
   }
   for(let j of [0,1,2]){
    let a=(.456+.107*j)*d
    const glass=m(a,.637,.011),end=m(a,.637,.131)
    g.rod(glass,end,.254,iron,6,18)
    const hole=(t,r)=>{
     let theta=t*tau
     return m(a+cos(theta)*r/17.713,.637+sin(theta)*r,.134)
    }
    g.tube(samples(19,t=>hole(t,.219)),.039,brass,6,6,true)
    for(let q=0;q<17;q++)g.tri(hole(q/17,.187),end,hole((q+1)/17,.187),0x31434a,1)
   }
  }
  const f=V(x,.584,z+5.782*side)
  g.tube(samples(29,t=>P(f,.674*cos(t*tau),.674*sin(t*tau),0)),.206,0x252828,6,9,true)
  for(let j=0;j<28;j++){
   const a=tau*j/28,t=(r,a,u)=>P(f,r*cos(a),r*sin(a),u)
   g.rod(t(.798,a,-.143),t(.879,a+.013,.006),.021,0x464648,6,4)
   g.rod(t(.879,a+.013,.006),t(.804,a+.029,.151),.021,0x464648,6,4)
  }
  for(let d of [-1,1])g.tube([P(f,.44*d,.393,side*.152),P(f,.557*d,.916,side*.174),P(f,.51*d,1.467,-side*.487),P(f,.277*d,1.621,-side*.487)],.044,0xe0c891,4,6)
  // Raised window eyebrows, drip strips, ventilator and wipers on the wheelhouse.
  const sg=b.i%2?-1:1,xx=x-7*sg
  for(let y of [3.115,4.314,4.741])g.box(xx,y,z+side*3.982,13.644,.087,.184,iron,6)
  for(let j=-2;j<=2;j++){
   const X=xx+2.195*j
   g.rod(V(X-.76,4.29,z+3.969*side),V(X-.139,3.408,z+4.012*side),.022,iron,6,5)
   g.rod(V(X-.203,3.321,z+4.029*side),V(X+.199,4.048,z+4.029*side),.023,steel,6,5)
  }
  for(let j of [-1,1]){
   const edge=xx+6.861*j
   if(side===1)for(let k=-1;k<=1;k++)g.box(edge,3.728,z+1.953*k,.078,1.269,.113,white,6)
   if(side===1)g.box(edge,3.014,z,.084,.091,7.845,brass,6)
   // Recessed watertight doors at either end.
   const q=z+side*1.984
   g.box(edge,2.622,q,.128,1.957,1.18,iron,6)
   g.box(edge+j*.047,2.614,q,.146,1.809,1.026,0xbcb598,6)
   g.box(edge+j*.162,3.058,q,.03,.583,.711,0x38505b,1)
   g.rod(V(edge+j*.152,2.414,q-.367),V(edge+j*.152,2.414,q-.131),.03,brass,6,6)
  }
 }
 // Small enamel identity painted just under the guard.
 let label=['清渠','藏风','灯塔','小满'][b.i],n=['QINGQU','CANGFENG','DENGTA','XIAOMAN'][b.i]
 for(let side of [-1,1]){
  const p=hull(side*(pi*.5+.127),.683,.14)
  g.sign('~7 '+label+'|'+n+'   0'+(b.i+1),p.x,p.y,p.z,2.71,.714,side===1?.037:pi-.037,'#f3dfae','#243933')
 }
}
