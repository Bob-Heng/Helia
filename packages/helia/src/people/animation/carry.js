// The same grip, dimensions in metres and hand-carried designs are used on screen,
// on the offline set and in the scale model. Grip centre is the local origin.
import {cameraShell} from './handheld.js'
import {opticalParts,panto} from '../appearance/panto.js'
import {paperFan} from './fan.js'
import {rolling,journey,cabinCase,rollCase} from './porter.js'
import {Matrix4,Euler,Quaternion} from 'three'
import {V,P,Batch,S,tint,clamp,mix,smooth,samples,sin,cos,min,pi,tau} from '../../core/geo.js'
import {wrist} from './wrist.js'
const metal=0xc8a164,ink=0x162b36,paper=0xf5ebd1
export const items=['sand','pine','indigo','folio','latte','bottle','tangerine']
const portfolio=['sand','pine','indigo','tangerine']
export function carry(o,id){
 if(o.fan)return 'ginkgo'
 if(o.scout)return 'cine'
 const luggage=journey(o)
 if(luggage)return luggage
 const r=((id+119)*677%1213)/1213
 if(o.mode==='walk'){
  if(o.bag)return o.p.y<-20?(r<.54?'folio':'indigo'):portfolio[(id*11+Math.floor(id/5))%4]
  if(o.commute)return r<.27?'folio':r<.4?'bottle':null
  return r<.046?'latte':r<.083?'bottle':null
 }
 if(o.saloon||o.link?.seat)return null
 if(o.wearable)return null
 if(o.mode==='idle'){
  if(o.p.y<-20)return r<.35?'folio':r<.64?'bottle':null
  return r<.22?'latte':r<.29?'indigo':null
 }
 if(o.mode==='talk'&&r<.145)return 'latte'
 if(o.mode==='shop'&&r<.34)return portfolio[id%4]
 return null
}
export const drink=k=>k==='latte'||k==='bottle'
function emblem(g,c,x,y,s,choice=0){
 const pt=(u,v)=>V(x,y+v*s,u*s)
 if(choice===0){
  for(let i=0;i<8;i++){
   const a=tau*i/8
   const v=(u,z)=>pt(u*cos(a)-z*sin(a),u*sin(a)+z*cos(a))
   g.quad(v(.16,0),v(.47,.17),v(.95,0),v(.46,-.17),c)
  }
 }else if(choice===1){
  for(let i=0;i<3;i++)g.tube(samples(18,t=>pt(t*2-1,.27*sin(2*pi*t-.34*i)-.37*i+.37)),s*.046,c,0,5)
 }else{
  let a=pt(.85,-.63),b=pt(-.85,-.63)
  g.tri(a,pt(-.09,.92),pt(-.09,-.63),c)
  g.tri(b,pt(-.17,-.63),pt(-.17,.55),c)
  g.rod(pt(-1,-.8),pt(.94,-.8),s*.022,c)
 }
}
function bag(g,k){
 const [c,thread,stamp,w,h,d,handle,choice]={
  sand:[0xd5a069,0x9b6245,0x814335,.126,.262,.292,.158,0],
  pine:[0x114e4b,0x295653,metal,.119,.304,.261,.156,1],
  indigo:[0x334c76,0xdab78a,paper,.102,.311,.316,.183,2],
  tangerine:[0xb34f25,0x702e28,paper,.115,.219,.258,.149,0]
 }[k]
 const woven=k==='indigo',band=woven?.036:.019
 const l=-handle-h
 g.box(0,l,0,w,.006,d,tint(c,.71))
 for(let r of [-1,1]){
  const A=(t,u)=>V(r*(w/2+(woven?.012:.004)*sin(pi*u)*sin(pi*t)),l+h*t,d*(u-.5))
  // Side gusset, two pressed folds and turned-in seam.
  let b=V(0,l,d*r*.5),a=V(0,-handle,d*r*.343),v=V(0,l+.074,d*r*.493)
  for(let dr of [-1,1]){
   const near=V(w*.5*dr,l,d*.5*r),far=P(near,0,h,0)
   g.tri(near,b,v,tint(c,.79))
   g.tri(near,v,far,tint(c,dr>0?.98:.86))
   g.tri(v,far,a,tint(c,dr>0?.91:.84))
   g.rod(far,a,.0011,tint(c,1.08),0,5)
   let x=r*w*.482,z=dr*d*.282,p=V(x,-handle-.017,z)
   if(woven){
    g.grid(2,11,(u,t)=>{let m=A(t,.5+dr*.252+(u-.5)*.057);m.x+=r*.0016;return m},thread)
    // Folded cotton webbing. Give even the edge-on view a real section
    // and feed the loose end through the handle in the wearer's palm.
    const path=(t,u)=>V(x*(1-t)**1.46+r*(.002*t+.0034*(1-t)+u*.149*sin(pi*t)),
     -handle*(1-t)**1.36,dr*(d*.252*(1-t)+.076*t)+u)
    g.grid(10,19,(u,t)=>{
     const rim=cos(tau*u),w=.0106*rim/(.71+.29*Math.abs(rim))
     const m=path(t,w)
     m.x+=.00238*sin(tau*u)
     return m
    },thread,0,true)
    for(let b of [-1,1]){
     const edge=samples(12,t=>path(t,.0098*b))
     g.tube(edge,.00121,tint(thread,.76),0,5)
    }
    for(let k=0;k<3;k++)g.box(r*(w*.5+.0031),-handle-.013-.004*k,dr*d*.252,.0023,.0017,.0193,tint(thread,.67))
   }else{
    g.ball(x*1.052,p.y,p.z,.0036,.005,.005,metal,S.metal,12,6)
    g.tube(samples(14,t=>V(x*(1-t)**1.425+r*.004*t,-(handle+.017)*(1-t)**1.375,dr*(d*.282*(1-t)+.069*t))),.0038,thread,0,7)
   }
  }
  g.grid(12,6,(u,t)=>A(t,u),c)
  g.grid(10,1,(u,t)=>{const v=A(1-t*band/h,u);v.x+=r*.001;return v},tint(c,1.055))
  if(!woven)g.rod(V(r*(w/2+.002),l+.017,-d/2),V(r*(w/2+.002),l+.017,d/2),.001,stamp)
  emblem(g,stamp,r*(w/2+(woven?.013:.005)),l+h*.51,.046,choice)
 }
 // Fold both handles into one padded grip. Keep the straps clear of
 // the index and little fingers even when the wrist bends in a crowd.
 const reach=woven?.078:.071
 g.rod(V(0,0,-reach),V(0,0,reach),.00715,thread,0,20)
 for(const s of [-1,1]){
  const band=(a,b,r,c,k=0)=>g.rod(V(0,0,s*(reach-a)),V(0,0,s*(reach-b)),r,c,k,16)
  band(.009,.0001,.00816,tint(thread,.78))
  band(.0081,.0067,.00839,metal,S.metal)
  band(.0027,.0013,.00839,metal,S.metal)
 }
 g.box(0,l+.375*h,0,w*.86,.743*h,d*.676,tint(c,.55))
 if(k==='sand'||k==='tangerine')for(let j=0;j<3;j++){
  let z=(j-1)*d*.21
  g.grid(8,4,(u,v)=>V(w*(u-.5)*(.63+.12*v),-handle-.079+v*(.076+.026*sin(pi*(3*u+.35*j))+.012*sin(tau*u)),z+.017*v*cos(u*14)),tint(paper,1-.046*j))
 }
}
function folio(g){
 const tan=0x754128,edge=0x492e24,thread=0xc5a66f
 const path=(x,y,h,d,r)=>Array.from({length:4},(_,j)=>samples(5,t=>{
   let a=pi*(j+t)/2
   return V(x,y+r*sin(a)+(j<2?h:-h),r*cos(a)+(j===0||j===3?d:-d))
 })).flat()
 for(let sign of [-1,1]){
  const rim=path(.042*sign,-.247,.126,.171,.024)
  g.tube(rim,.004,edge,0,7,true)
  g.tube(path(.0426*sign,-.247,.122,.166,.022),.00076,thread,0,5,true)
  g.tube([V(.036*sign,-.125,-.077),V(.029*sign,-.056,-.066),V(.012*sign,-.012,-.049),V(.01*sign,-.004,-.036),V(.01*sign,-.004,.036),V(.012*sign,-.012,.049),V(.029*sign,-.056,.066),V(.036*sign,-.125,.077)],.009,edge,0,9)
  for(const z of [-.079,.079]){
   g.box(sign*.046,-.123,z,.006,.064,.029,edge)
   g.ball(sign*.051,-.13,z,.0027,.0038,.0038,metal,S.metal)
  }
  g.box(.046*sign,-.216,0,.011,.012,.284,edge)
  g.box(.052*sign,-.217,.124,.004,.024,.014,metal,S.metal)
  g.box(.047*sign,-.225,-.072,.005,.004,.058,metal,S.metal)
 }
 g.prism(path(-.041,-.247,.126,.171,.024),V(.082,0,0),tan,S.velvet)
 g.tube(path(0,-.247,.126,.171,.024),.0027,metal,S.metal,6,true)
}
function beverage(g,bottle){
 const main=bottle?0x406863:paper,top=bottle?0x13282b:0xece5d2
 g.cyl(0,bottle?-.013:0,0,.032,bottle?.197:.126,main,bottle?S.metal:0,32,bottle?.032:.042)
 g.ring(0,bottle?-.111:-.063,0,.0305,.0017,top,0,32)
 if(bottle){
  g.cyl(0,.093,0,.032,.017,main,S.metal,32,.026)
  g.cyl(0,.111,0,.026,.021,top,S.metal,32)
  g.ring(0,.104,0,.0259,.0016,0xb2bba8,S.metal)
  for(let n=0;n<24;n++){
   const a=n*tau/24
   g.cyl(.0259*cos(a),.113,.0259*sin(a),.00085,.012,top,0,6)
  }
  g.tube(samples(26,t=>V(0,.106+.046*sin(pi*t),.023*cos(pi*t))),.0036,0xa57645)
 }else{
  g.cyl(0,.002,0,.037,.059,0xc88c4c,0,32,.0416)
  g.ring(0,.064,0,.042,.0021,top,0,36)
  g.cyl(0,.068,0,.0446,.009,top,0,36,.043)
  g.ring(0,.075,0,.036,.0035,top,0,36)
  // A raised oval moulding with a recessed drinking slot. Its shoulder
  // rolls over the lower lip as the traveller raises the base of the cup.
  const profile=[
   [72.26,34.74,13.03,7.59],[77.18,35.26,11.61,6.08],
   [79.36,36.22,10.2,5.22],[80.79,36.98,8.24,3.68],
   [81.52,37.48,7.21,2.42],[81.52,37.5,5.57,1.49],
   [80.84,37.48,5.27,1.35],[78.8,37.29,4.95,1.34]]
  const oval=(u,[h,z,w,d])=>V(.001*w*cos(u*tau),.001*h,.001*(z+d*sin(u*tau)))
  for(let k=1;k<profile.length;k++){
   g.grid(32,1,(u,v)=>oval(u,profile[k-1+v]),k===7?0x664c40:top,0,true)
  }
  for(let j=0;j<32;j++)g.tri(oval(j/32,profile[7]),V(0,.07857,.03729),oval((j+1)/32,profile[7]),0x251b15)
  g.ring(0,.074,0,.021,.0009,top,0,32)
  const from=g.p.length
  emblem(g,0x60381c,.042,0,.011,0)
  for(let i=from;i<g.p.length;i+=3){
   const z=g.p[i+2]
   g.p[i]=z
   g.p[i+2]=-Math.sqrt((.03991+.078*g.p[i+1])**2-z*z)
  }
 }
}
export const luggage=[...items,'willow','copper','ginkgo','cine']
export const wardrobeItems=[...luggage,'timepiece',...opticalParts]
function timepiece(g){
 // The strap closes around local Z, with the crystal normal along local Y.
 const strap=0x294840,crown=0xb89052,dial=0x164037,silver=0xecead8
 const loop=(a,z,r)=>V(r*cos(a),.89*r*sin(a),z)
 g.grid(36,3,(u,v)=>loop(tau*u,(v-.5)*.018,.0312),strap,4)
 g.grid(36,3,(u,v)=>loop(tau*u,(.5-v)*.018,.0294),strap,4)
 for(let side of [-1,1]){
  g.grid(36,1,(u,v)=>loop(tau*u,.009*side,.0294+v*.0018),strap,4)
  g.box(0,.0271,side*.018,.016,.004,.005,crown,6)
  for(let j=0;j<27;j++)g.rod(loop(j*.221,.007*side,.0315),loop(j*.221+.107,.007*side,.0315),.00029,0xa18b64,4,4)
 }
 g.cyl(0,.0293,0,.0195,.0066,crown,6,40)
 g.cyl(0,.0328,0,.0177,.0012,dial,0,44)
 g.ring(0,.0336,0,.0183,.0012,0xeacb81,6,40,1,6)
 for(let j=0;j<12;j++){
  let a=tau*j/12
  g.rod(V(.014*sin(a),.0339,.014*cos(a)),V(.016*sin(a),.0339,.016*cos(a)),j%3?.00039:.00067,silver,6,5)
 }
 // Ten o'clock. Two hands at this scale, as on the clock over the old shop.
 for(let [a,len,w] of [[-pi/3,.011,.00081],[.002,.014,.00052]]){
  g.rod(V(0,.0341,0),V(sin(a)*len,.0342,cos(a)*len),w,silver,6,6)
 }
 g.cyl(0,.0346,0,.00135,.0011,crown,6,8)
}
export function portable(k){
 const g=new Batch()
 if(opticalParts.includes(k))panto(g,k==='mineral')
 else if(k==='ginkgo')paperFan(g)
 else if(k==='cine')cameraShell(g)
 else if(rolling(k))cabinCase(g,k)
 else if(k==='timepiece'){
  timepiece(g)
  for(let i=0;i<g.p.length;i++)g.p[i]*=.951
 }
 else if(k==='folio')folio(g)
 else if(drink(k))beverage(g,k==='bottle')
 else bag(g,k)
 return g
}
const m=new Matrix4(),a=V(),b=V(),E=new Euler()
// Put both hands in a palm frame, using the actual proportions of this
// resident. Fit four finger centres just beyond the webbing and rotate
// about the three knuckles in turn. The thumb has its own shorter arc.
// q interpolates from offering an open palm to resting the hand loosely.
function palmShape(meta,points,ids,normals,q){
 const {p,r,inv,f}=wrist(meta),i=[],v=[],n=[],pointer=[]
 const samples=[]
 const reference=j=>{
  a.fromArray(points,3*j);a.x=Math.abs(a.x)
  return a.sub(p).applyMatrix4(r).divideScalar(f)
 }
 for(let j=0;j<meta.vertices;j++)if(ids[j*4]===6){
  reference(j)
  if(a.y<-.132&&a.y>-.154)samples.push(a.z)
 }
 let centres=[-.035,-.009,.021,.054]
 const digit=z=>{
  let k=0
  while(k<3&&z>(centres[k]+centres[k+1])*.5)k++
  return k
 }
 for(let pass=0;pass<5;pass++){
  let total=[0,0,0,0],count=[0,0,0,0]
  for(let z of samples){const k=digit(z);total[k]+=z;count[k]++}
  centres=centres.map((z,k)=>count[k]>7?total[k]/count[k]:z)
 }
 const centre=centres.reduce((x,y)=>.25*y+x,0)
 for(let j=0;j<meta.vertices;j++){
  const J=ids[4*j]
  if(J!==6&&J!==12)continue
  const sign=J===6?1:-1
  reference(j)
  const d=-a.y
  if(d<.025)continue
  let theta=0
  const thumb=smooth(clamp((-a.x-.048)/.031))*smooth(clamp((a.z-.022)/.026))*(1-smooth(clamp((d-.095)/.033)))
  if(thumb>.0001){
   const load=thumb*(.312+.688*q)
   a.x+=load*.0165;a.y-=load*.015;a.z-=load*.009
   theta=-.131*load
  }
  if(d>.079&&thumb<.999){
   const k=digit(a.z),line=centres[k]
   if(k===3&&J===12&&thumb<.03&&meta.id==='designer')pointer.push(j)
   const u=k/3,other=1-u
   const fall=1-thumb
   const joint=(y,angle,x)=>{
    const phi=fall*angle*smooth(clamp((d-y+.014)/.028))
    const C=cos(phi),S=sin(phi),dx=a.x-x,dy=a.y+y
    theta+=phi
    a.x=x+C*dx+S*dy
    a.y=-y+C*dy-S*dx
   }
   const offset=-.015-.222*(line-centre)
   const pip=[.119,.131,.138,.13][k]
   const dip=[.14,.157,.166,.154][k]
   joint(dip,.042+.039*other+q*(.181+.18*other),offset-.32*(dip-.09))
   joint(pip,.1+.131*other+q*(.436+.32*other),offset-.27*(pip-.09))
   joint(.093,.057+.061*other+q*(.167+.131*other),offset)
   // Adduct without narrowing the fingers. Preserve the web at the roots.
   let gather=(.142+.171*q)*smooth(clamp((d-.095)/.069))*fall
   a.z-=gather*(line-centre)
  }
  if(d<=.079&&thumb===0)continue
  a.multiplyScalar(f).applyMatrix4(inv).add(p)
  i.push(j);v.push(a.x*sign,a.y,a.z)
  if(normals){
   a.fromArray(normals,3*j);a.x*=sign;a.applyMatrix4(r)
   const {x,y}=a,C=cos(theta),S=sin(theta)
   a.set(x*C+y*S,y*C-x*S,a.z).applyMatrix4(inv).normalize()
   n.push(a.x*sign,a.y,a.z)
  }
 }
 return {i,v,n,pointer}
}
export function restHands(meta,points,ids,normals=null){
 return palmShape(meta,points,ids,normals,.139)
}
// A single additional vertex attribute. The fourth component selects the
// positive-X fingers, negative-X fingers, or ribcage / fabric response.
export function secondary(meta,points,ids){
 const initial=restHands(meta,points,ids),fold=palmShape(meta,points,ids,null,1)
 const i=[],v=[],channel=[]
 for(let k=0;k<initial.i.length;k++){
  let j=initial.i[k]
  if(fold.i[k]!==j)throw Error('palm topology '+meta.id)
  let dx=fold.v[3*k]-initial.v[3*k],dy=fold.v[3*k+1]-initial.v[3*k+1],dz=fold.v[3*k+2]-initial.v[3*k+2]
  if(dx*dx+dy*dy+dz*dz<1e-11)continue
  i.push(j);v.push(dx,dy,dz);channel.push(ids[j*4]===6?0:1)
 }
 const chest=meta.pivot[1][1],neck=meta.pivot[2][1],span=neck-chest
 for(let j=0;j<meta.vertices;j++){
  const x=points[3*j],y=points[3*j+1],z=points[3*j+2]
  if(y<chest-.174||y>neck-.036||Math.abs(x)>.222)continue
  const rib=(y-chest)/span
  const s=smooth(clamp((rib+.444)/.787))*smooth(clamp((.91-rib)/.417))*smooth(clamp((.222-Math.abs(x))/.084))
  const inhale=s*smooth(clamp((z+.063)/.126))
  if(s>.001){
   i.push(j);v.push(s*x*.011,.00172*inhale,.00376*inhale-.00041*s)
   channel.push(2)
  }
 }
 return initial.pointer.length?{i,v,channel,pointer:initial.pointer}:{i,v,channel}
}
export function restBind(meta,points,joints,normals){
 const out=restHands(meta,points,joints,normals)
 for(let [j,id] of out.i.entries())for(let k=0;k<3;k++){
  points[id*3+k]=out.v[j*3+k]
  normals[id*3+k]=Math.round(127*out.n[j*3+k])
 }
}
// Flex only the fingertips that actually wrap the handle. Use an arc-length
// parametrisation so the fingernails don't collapse to the handle centre.
export function gripShape(meta,points,joints,normals=null){
 const {p,r,inv,f}=wrist(meta),i=[],v=[],n=[]
 for(let j=0;j<meta.vertices;j++){
  if(joints[j*4]!==6)continue
  const k=j*3
  a.fromArray(points,k).sub(p).applyMatrix4(r).divideScalar(f)
  const d=-a.y-.09
  if(d<=0)continue
  const th=min(2.94,d/.0365),t=smooth(clamp(d/.031))
  const radius=clamp(.0365+a.x+.023+.278*d,.021,.052)
  a.lerp(b.set(-.0595+cos(th)*radius,-.09-sin(th)*radius,a.z),t)
  a.multiplyScalar(f).applyMatrix4(inv).add(p)
  i.push(j);v.push(a.x,a.y,a.z)
  if(normals){
   a.fromArray(normals,k).applyMatrix4(r)
   let x=a.x,y=a.y,alpha=th*t
   a.set(x*cos(alpha)+y*sin(alpha),y*cos(alpha)-x*sin(alpha),a.z).applyMatrix4(inv).normalize()
   n.push(a.x,a.y,a.z)
  }
 }
 return {i,v,n}
}
// A shopping handle and a tapered cup have different radii. Resolve a
// continuous arc on the sleeve, including the opposed thumb and the heel
// of the hand. x/y lie in the grasp plane, z runs along the cylinder.
export function tumbler(meta,points,joints,bottle=false,sign=1){
 const handle=bottle==='ginkgo'
 const {p,r,inv,f}=wrist(meta),i=[],v=[]
 const xc=-.058*f,yc=-.094*f,zc=.007*f
 const sleeve=z=>bottle?.032:.037+.07937*z+.00242*smooth(clamp((.0395-Math.abs(z-.002))/.0095))
 const palm=bottle?.032:.041
 let gripRadius=palm
 const finger=sign>0?6:12
 if(!handle){
  // Measure the fleshy part of this person's thumb in their own rest
  // pose. Its distance from the bone sets the radius of the grip.
  for(let j=0;j<meta.vertices;j++)if(joints[4*j]===finger){
   a.fromArray(points,3*j);a.x*=sign
   a.sub(p).applyMatrix4(r).divideScalar(f)
   const dx=a.x+.054,dy=.046+a.y,dz=a.z-.046
   if(a.x>=-.063||a.z<.025||a.y<=-.104)continue
   const t=-.81574*dx-.47485*dy+.33028*dz
   const off=.28542*dx+.16619*dy+.94388*dz
   const z=.0228+f*(off-.071*t)
   gripRadius=Math.max(gripRadius,sleeve(z)+.00044-(.86421*dy-.50313*dx)*f*.92)
  }
 }
 for(let j=0;j<meta.vertices;j++)if(joints[4*j]===finger){
  a.fromArray(points,3*j);a.x*=sign
  a.sub(p).applyMatrix4(r)
  const h=-a.y/f,z=a.z/f,x=a.x/f
  if(h<.005)continue
  let u=a.x-xc,w=yc-a.y
  const radius0=Math.hypot(u,w)
  const round=handle?0:.0112*smooth(clamp((-x-.025)/.02))*smooth(clamp((z+.006)/.029))
  const start=Math.atan2(w,u+round)
  const across=clamp((z+.034)/.089)
  const zGrip=handle?.949*(a.z-zc)-.0016:.94*(a.z-zc)-.0057
  const cover=handle?.01406:sleeve(zGrip)
  const web=handle?0:smooth(clamp((z-.011)/.022))*smooth(clamp((.113-h)/.038))*smooth(clamp((x+.061)/.014))
  const pad=cover+(handle?.00086:bottle?.0014+.00325*web:.00095+.00218*web)
  const base=-.008-.0338*across**1.61-(h-.091)*(.289+.042*across)
  const lead=smooth(clamp((h-(handle?.033:.047))/(handle?.064:.062)))
  const arc=(h-.092)*f/(pad+.009)+.039
  const axial=handle?Math.min(3.513,arc):arc
  const theta=start+lead*Math.atan2(sin(axial-start),cos(axial-start))
  const margin=clamp((x-base)*(handle?.709:.681)+(handle?.0069:.0094),.00008,.028)
  const near=mix(Math.max(0,radius0-pad),margin,lead)
  const length=pad+near
  const shape=smooth(clamp((h-.007)/.034))
  a.lerp(b.set(xc+length*cos(theta),yc-length*sin(theta),zc+zGrip),shape)
  if(!handle&&x<-.034&&z>.014&&h<.114){
   // Unroll the original thumb about its own axis. Bend its centre line
   // around the cup, preserving its radial and axial cross sections.
   const reach=smooth(clamp((-x-.035)/.037))*smooth(clamp((z-.014)/.018))*smooth(clamp((.09-h-.74*(x+.052))/.022))
   const dx=x+.054,dy=.046-h,dz=z-.046
   const line=-.81574*dx-.47485*dy+.33028*dz
   const side=-.50313*dx+.86421*dy
   const high=.28542*dx+.16619*dy+.94388*dz
   const axial=.0228+f*(high-.071*line)
   const phi=1.436+line*f/gripRadius
   const angle=Math.atan2(a.y-yc,a.x-xc)
   const sweep=angle+reach*Math.atan2(sin(phi-angle),cos(phi-angle))
   const close=gripRadius+side*f*.92
   const radial=mix(Math.hypot(a.x-xc,a.y-yc),close,reach)
   a.set(xc+radial*cos(sweep),yc+radial*sin(sweep),mix(a.z,zc+axial,reach))
  }
  if(handle&&x<-.036&&z>.015&&h<.112){
   // Oppose the thumb at its base and bend the last phalanx around the
   // grip. Rotating the actual vertices preserves the pad and thumbnail.
   const spread=smooth(clamp((-x-.042)/.025))*smooth(clamp((z-.015)/.018))*smooth(clamp((.084-h-.728*(x+.052))/.018))
   const last=smooth(clamp((-x-.074)/.018))
   const dx=x+.054,dy=.044-h,dz=z-.046
   const yaw=-.692,roll=-.141
   const xx=dx*cos(yaw)+dz*sin(yaw),Z=dz*cos(yaw)-dx*sin(yaw)+.044
   const X=xx*cos(roll)-dy*sin(roll)-.056,Y=xx*sin(roll)+dy*cos(roll)-.055
   const u=X+.085,v=Z-.044,theta=-.461*last
   const rx=u*cos(theta)+v*sin(theta)-.085,rz=v*cos(theta)-u*sin(theta)+.044
   b.set(rx*f,Y*f,rz*f)
   a.lerp(b,spread)
  }
  a.applyMatrix4(inv).add(p)
  i.push(j);v.push(a.x*sign,a.y,a.z)
 }
 return {i,v}
}
const normal=V(),forward=V(),across=V()
export function watchFit(meta,matrices,q=0){
 const wrist=a.fromArray(meta.pivot[6]).applyMatrix4(matrices[6])
 forward.subVectors(wrist,b.fromArray(meta.pivot[5]).applyMatrix4(matrices[5])).normalize()
 normal.set(1-.863*q,.034+.948*q,.196-.539*q)
 across.crossVectors(normal,forward).normalize()
 normal.crossVectors(forward,across).normalize()
 return m.makeBasis(across,normal,forward).setPosition(wrist.addScaledVector(forward,-.034))
}
// Keep the folded handle seated against the curled fingers. Rotate
// about the long axis freely as the forearm sweeps past the hip.
const hinge=new Quaternion()
function suspended(phase,swing,act){
 const pitch=-.029-.086*swing*sin(phase-.75)+(act?.swingBag||0)
 return m.makeRotationFromEuler(E.set(pitch,.068*sin(phase-.2)*swing,.106+.026*cos(phase*.77),'YXZ'))
}
export function seatHandle(meta,hand,key,act){
 if(!portfolio.includes(key))return false
 const {inv}=wrist(meta)
 a.set(0,0,1).transformDirection(inv).applyQuaternion(hand)
 b.set(0,0,1).transformDirection(suspended(act.angle||0,act.drive||0,act))
 hand.premultiply(hinge.setFromUnitVectors(a,b))
 return true
}
export function holdPoint(meta,key){
 const fit=wrist(meta)
 return portfolio.includes(key)?fit.handle:rolling(key)?fit.rail:fit.marker
}
export function fitCarry(meta,matrices,key,phase,swing,act=null){
 if(act?.cineFrame&&key==='cine')return act.cineFrame
 if(act?.fanFrame&&key==='ginkgo')return act.fanFrame
 if(act?.cupFrame&&drink(key))return act.cupFrame
 const {marker,handle,rail}=wrist(meta)
 if(portfolio.includes(key))return suspended(phase,swing,act).setPosition(a.copy(handle).applyMatrix4(matrices[6]))
 if(rolling(key))return rollCase(a.copy(rail).applyMatrix4(matrices[6]))
 const cup=drink(key)
 const aside=key==='folio'&&act?.asideStep
 const lean=cup?.031+.019*cos(phase):.106+.026*cos(phase*.77)
   +(aside?.outward||0)*.116+(aside?.swing||0)*.044
 const pitch=cup?-.012*sin(phase):-.029-.086*swing*sin(phase-.75)
 return m.makeRotationFromEuler(E.set(pitch,cup?.8:.068*sin(phase-.2)*swing,lean,'YXZ'))
  .setPosition(a.copy(marker).applyMatrix4(matrices[6]))
}
