// Parametric road vehicles. Local X is forward and the wheel contact plane is at y = 0.
import {V,P,tau,pi,abs,max,min,sqrt,cos,sin,clamp,smooth,tint,steel,brass,mix,S,samples} from '../../core/geo.js'
const rubber=0x20252a,shadow=0x13222b,chrome=0xcbd5d4,smoke=0x43707e,reflect=0xe7ba7c
export const fleet=[
 // half-length, half-track, axle station, rolling radius, roof height, rear glass rake, A pillar, waist
 [2.18,.802,1.363,.354,1.496,.54,.65,.981],
 [2.21,.818,1.375,.373,1.733,.26,.456,1.024],
 [2.255,.818,1.429,.36,1.438,.72,.66,.945],
 [1.95,.789,1.251,.355,1.58,.425,.549,.959],
 [2.215,.82,1.41,.381,1.627,.454,.59,1.033]
]
export function wheel(g,x,z,r,s,id){
 const n=22
 const section=[[.6,-.091],[.876,-.112],[.98,-.088],[1,-.062],[1,.059],[.98,.082],[.84,.118],[.721,.113]]
 const at=(a,rad,h)=>V(x+r*rad*cos(a),r+r*rad*sin(a),z+s*h)
 g.grid(n,section.length-1,(u,v,k,j)=>at(u*tau,...section[j]),(u,v,k,j)=>j<4?(k%2?0x262c32:rubber):0x191f23,0,true)
 g.grid(n,2,(u,v,k,j)=>at(u*tau,...[[.73,.096],[.697,.121],[.656,.109]][j]),chrome,S.metal,true)
 g.grid(n,1,(u,v)=>at(u*tau,.63*v,.064),0x445056,S.metal,true)
 let spokes=5+(id%3)
 for(let k=0;k<spokes;k++){
  let a=k*tau/spokes
  g.quad(at(a-.46,.153,.121),at(a-.15,.69,.112),at(a+.114,.69,.112),at(a+.398,.152,.121),id===2?0x839599:chrome,S.metal)
  g.quad(at(a+.344,.155,.119),at(a+.057,.673,.114),at(a+.279,.673,.114),at(a+.528,.3,.116),steel,S.metal)
 }
 g.grid(12,1,(u,v)=>at(u*tau,.176*v,.126),shadow,S.metal,true)
 g.grid(8,1,(u,v)=>at(u*tau,.064*v,.128),id===3?brass:chrome,S.metal,true)
}
export function electric(g,id,paint,moving=false){
 const [L,track,axle,r,H,rake,nose,W]=fleet[id]
 const rim=r+.062,B=track+.117,rail=H>1.6,accent=rail?0x1e3842:paint
 function waist(x){
  let t=x/L
  return W+.033*cos(t*pi*.74)-.054*t-.097*smooth(clamp((t-.49)/.51))
 }
 function width(x){
  let u=abs(x)/L
  let w=clamp((u-.78)/.22)
  return B+.031*cos((x-axle)*pi/axle)-.162*w*w*w
 }
 const arch=x=>{
  const a=abs(abs(x)-axle)
  if(a>=rim+.02)return .187
  if(a>rim)return mix(r,.187,(a-rim)/.02)
  return r+sqrt(max(0,rim**2-a*a))
 }
 const skin=(x,v,s)=>{
  let y=mix(arch(x),waist(x),v),f=y/waist(x)
  let sculpt=.037*sin(pi*f)-.022*cos(tau*f)+.022*sin(11.8*f-1.36)
  return V(x,y,s*(width(x)+sculpt))
 }
 // Sills and stamped door panels follow the same tangencies as the wheel arches.
 g.box(0,.24,0,L*1.92,.133,track*1.6,shadow)
 for(let s of [-1,1]){
  let pts=[],add=(x0,x1,n)=>{for(let j=0;j<n;j++)pts.push(mix(x0,x1,j/n))}
  add(-L,-axle-rim-.02,4)
  for(let axleX of [-axle,axle]){
   pts.push(axleX-rim-.02)
   for(let j=0;j<=16;j++)pts.push(axleX-rim*cos(pi*j/16))
   add(axleX+rim+.02,axleX<0?axle-rim-.02:L,axleX<0?14:6)
   if(!moving)wheel(g,axleX,s*track,r,s,id)
   let lip=samples(21,t=>{let x=axleX-rim*cos(pi*t);return V(x,r+rim*sin(pi*t),s*(width(x)+.041))})
   lip.unshift(P(lip[0],0,.183-r,0));lip.push(P(lip.at(-1),0,.183-r,0))
   g.tube(lip,.029,accent,S.metal,5)
   g.grid(lip.length-1,1,(u,v,i)=>P(lip[i],0,0,-.333*s*v),shadow)
  }
  pts.push(L)
  g.grid(pts.length-1,8,(u,v,k)=>skin(pts[k],v,s),paint,S.metal)
  let belt=samples(28,t=>skin(mix(-L,L,t),1,s))
  g.tube(belt,.018,chrome,S.metal,4)
  for(let [x0,x1] of [[-axle+rim+.04,axle-rim-.04],[-L,-axle-rim-.02],[axle+rim+.02,L]]){
   let curve=samples(10,t=>skin(mix(x0,x1,t),.076,s))
   g.tube(curve,.044,shadow,S.metal,4)
   g.tube(curve.map(v=>P(v,0,.023,.032*s)),.012,id===2?reflect:chrome,S.metal,4)
  }
  for(let x of [-axle+.24,-.22,.96]){
   let seam=samples(11,v=>P(skin(x+(v-.7)*.083,v,s),0,0,s*.004))
   g.tube(seam,.006,shadow,0,4)
   if(x<.5){
    let p=skin(x+.177,.869,s)
    g.box(p.x,p.y,p.z+.013*s,.19,.033,.025,chrome,S.metal)
   }
  }
 }
 const x0=-L+.27,x1=L-.91,left=x0+rake,right=x1-nose
 function head(x,v,s){
  let waistPt=skin(x,1,s)
  return V(x,mix(waist(x),H-.067,v)+.018*sin(v*pi),mix(waistPt.z,s*.689,v)+.026*s*sin(v*pi))
 }
 function crown(x,t){return V(x,H-.067+.067*(1-t*t)+.022*sin(pi*(x-left)/(right-left)),.689*t)}
 for(let s of [-1,1]){
  let roofEdge=t=>mix(left,right,t),side=(t,v)=>head(mix(mix(x0,x1,t),roofEdge(t),v),v,s)
  g.grid(12,4,side,smoke,S.glazing)
  for(let t of [0,.143,.563,1]){
   let stripe=samples(6,v=>side(t,v))
   g.tube(stripe,t===0?.067:t===1?.044:t<.3?.018:.048,t===0?accent:shadow,S.metal,5)
   if(t===0||t===1)g.tube(stripe.map(p=>P(p,0,0,.025*s)),t===0?.047:.032,paint,S.metal,5)
  }
  g.tube(samples(10,t=>side(t,1)),.041,id===4?shadow:paint,S.metal,6)
  if(rail){
   g.tube(samples(11,t=>P(crown(roofEdge(t),.874*s),0,.094*sin(pi*t),0)),.029,chrome,S.metal,5)
  }
  const mirror=V(x1-.238,W+.107,s*(B+.112))
  g.rod(head(x1-.22,.09,s),mirror,.031,shadow,0,6)
  g.ball(mirror.x,mirror.y,mirror.z,.103,.075,.144,paint,S.metal,8,4)
  g.ball(mirror.x-.071,mirror.y,mirror.z,.026,.052,.106,chrome,S.metal,8,4)
  // Two seats per side, a contoured headrest and a centre console visible through the glazing.
  for(let k of [-1,1]){
   let x=k*.51-.17,z=s*.431
   g.ball(x,.51,z,.295,.124,.287,0x514842,0,8,4)
   g.rod(V(x-.144,.43,z),V(x-.336,H-.469,z),.247,0x624e40,0,7,.226)
   g.ball(x-.336,H-.301,z,.123,.141,.163,0x8d7354,0,8,4)
  }
 }
 g.grid(10,10,(u,v)=>crown(mix(left,right,u),v*2-1),id===2||id===3?shadow:paint,S.metal)
 if(!rail)g.grid(7,6,(u,v)=>P(crown(mix(left+.12,right-.12,u),(v-.5)*1.68),0,.008,0),0x243841,S.metal)
 let steering=V(.623,.953,-.454)
 g.tube(samples(16,t=>P(steering,-.058*cos(t*tau),.141*cos(t*tau),.152*sin(t*tau))),.024,shadow,0,5,true)
 g.rod(steering,V(.945,.723,-.454),.071,shadow)
 g.box(.26,.51,0,1.41,.324,.261,0x344447)
 g.box(.935,.758,0,.424,.356,B*1.75,0x1f3135)
 for(let d of [-1,1]){
  const x=d<0?x0:x1,top=d<0?left:right
  function deck(t,q){
   let u=mix(x,L*d,t)
   return V(u,waist(u)+.05*(1-q*q),q*skin(u,1,1).z)
  }
  function windshield(u,v){
   let h=head(mix(x,top,v),v,1)
   return V(h.x,h.y+mix(.05,.067,v)*(1-u*u),h.z*u)
  }
  g.grid(14,6,(u,v)=>windshield(2*u-1,v),smoke,S.glazing)
  for(let v of [0,1])g.tube(samples(12,u=>windshield(2*u-1,v)),.022,shadow,S.metal,5)
  g.grid(7,10,(u,v)=>deck(u,2*v-1),paint,S.metal)
  let cap=(q,t)=>{
   let end=skin(d*L,t,1)
   return V(d*(L+.035*(1-q*q)*sin(t*pi)),end.y+.05*t*(1-q*q),end.z*q)
  }
  g.grid(14,8,(u,v)=>cap(u*2-1,v),paint,S.metal)
  const bar=(l,h,t,r,c,k)=>g.tube(samples(14,u=>P(cap(mix(l,h,u),t),.009*d,0,0)),r,c,k,5)
  bar(-.955,.955,.26,.056,shadow,S.metal)
  bar(-.969,.969,.758,.061,shadow,S.metal)
  bar(-.958,.958,.79,.013,d>0?0xdbfff5:0xe65c35,S.light)
  for(let s of [-1,1]){
   for(let j=0;j<=id%3;j++)bar(s*(.6+j*.124),s*(.683+j*.124+(id%3===0?.196:0)),.718,.027,d>0?0xfffae4:0xff3a20,S.light)
   let p=cap(.834*s,.32)
   g.box(p.x,p.y,p.z,.061,.092,.139,shadow,S.metal)
  }
  let plate=cap(0,.43)
  g.box(plate.x+.023*d,plate.y,0,.024,.137,.453,d>0?0xe2ebdb:0x308773,S.metal)
  for(let j=0;j<7;j++)g.box(plate.x+.043*d,plate.y,(j-3)*.056,.008,.072,.024,d>0?shadow:0xc5f3d4)
 }
}
// The glazings are translucent. Occupants sit behind the wheel and
// below the roof contour, with hands fixed to opposite sectors of the rim.
export function motorist(g,id,v){
 const [L,track,axle,r,H]=fleet[id]
 const hair=[0x373432,0x221e22,0x613b29,0x282330,0x67615b][v%5]
 const skin=[0xdfa37c,0x995a41,0xdea788,0xc57f5d][v%4]
 const coat=[0x566572,0x144343,0xc9bb91,0x813f2a,0x416a6e,0x7c673b][v%6]
 const z=-.437,shine=0x201b19,y=1.177+(H-1.438)*.38
 for(let side of [-1,1]){
  const c=z+side*.094
  g.rod(V(.254,.631,c),V(.673,.562,c),.082,0x363943,20,7,.098)
  g.rod(V(.661,.567,c),V(.827,.333,c),.094,0x363943,20,7,.071)
 }
 g.rod(V(.282,.621,z),V(.193,y-.19,z),.138,coat,0,11,.159)
 g.ball(.196,y-.208,z,.137,.091,.208,coat,0,10,5)
 g.cyl(.196,y-.123,z,.067,.139,skin,0,9)
 g.ball(.205,y,z,.105,.137,.093,skin,0,13,8)
 g.ball(.181,y+.043,z,.118,.112,.101,hair,0,13,8)
 g.ball(.311,y-.015,z,.022,.027,.024,skin,0,7,4)
 g.rod(V(.29,y-.054,z-.024),V(.29,y-.054,z+.024),.004,0xa95144,0,5)
 g.rod(V(.302,y-.149,z-.16),V(.409,.668,z+.128),.014,0x282e31,0,5)
 for(let s of [-1,1]){
  g.ball(.185,y-.009,z+s*.089,.023,.04,.016,skin,0,7,5)
  g.ball(.302,y+.008,z+s*.037,.009,.006,.012,shine,0,7,4)
  if(v%4===1)g.rod(V(.181,y+.019,z+s*.095),V(.315,y+.019,z+s*.068),.007,shine,6,5)
  const shoulder=V(.213,y-.206,z+s*.175),elbow=V(.397,.878,z+s*.209),palm=V(.611,.979,-.454+s*.149)
  g.rod(shoulder,elbow,.069,coat,0,8,.056)
  g.ball(elbow.x,elbow.y,elbow.z,.056,.055,.056,coat)
  g.rod(elbow,palm,.054,v%3===1?skin:coat,0,8,.036)
  g.ball(palm.x,palm.y,palm.z,.051,.042,.034,skin,0,8,5)
 }
 if(id===1||id===4){
  const blue=0x213647
  for(let i=0;i<6;i++)g.box(-1.376+i*.308,H+.044,0,.296,.021,1.023,blue,7)
  for(let i of [-1,1])g.box(-.604,H+.041,i*.51,1.935,.031,.027,0xadbbb6,6)
 }
}
