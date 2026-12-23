// Moving geometry. The frame, steerer, saddle, two wheels, chainring and
// flat pedals each have a transform. The parked cycles use the street kit.
import {Matrix4} from 'three'
import {Batch,V,P,tau,samples,sin,cos} from '../../core/geo.js'
import {cycle,bankFrame,pedalTilt,pedal} from '../animation/cycling.js'
const black=0x252828,graphite=0x424443,steel=0xa2a49e,cream=0xf5e2b0,amber=0xe6821c,
 paint=0x25827a,leather=0x673e2b,hub=0xc59b65
function axis(g,x,y,z,w,r,color,n=10){
 g.rod(V(x-w*.5,y,z),V(x+w*.5,y,z),r,color,6,n)
}
function halo(g,x,y,z,r,k,c,n=32){
 g.tube(samples(n,t=>V(x,y+r*cos(t*tau),z+r*sin(t*tau))),k,c,6,6,true)
}
function wheel(g){
 halo(g,0,0,0,.333,.027,black,36)
 for(let s of [-1,1])halo(g,.018*s,0,0,.341,.0038,cream,33)
 halo(g,0,0,0,.302,.011,steel,32)
 axis(g,0,0,0,.097,.023,hub)
 for(let j=0;j<20;j++){
  const a=tau*j/20,s=j%2?1:-1
  g.rod(V(s*.034,.015*cos(a+.52*s),.015*sin(a+.52*s)),V(0,.299*cos(a),.299*sin(a)),.0027,steel,6,3)
 }
 g.box(0,.237,0,.017,.077,.037,amber,6)
 g.box(0,-.275,0,.013,.047,.014,black,6)
}
function fender(g,z,c){
 g.tube(samples(17,i=>{const a=(i*1.07-.521)*Math.PI;return V(0,.36+.383*cos(a),z+.383*sin(a))}),.021,c,6,6)
}
function shell(g){
 const b=V(0,cycle.hub,0),c=V(0,.795,-.135),a=V(0,.874,.406)
 g.rod(b,c,.027,paint,6,9)
 g.rod(b,P(a,0,-.146,.044),.041,paint,6,11,.025)
 g.rod(P(c,0,-.083,0),P(a,0,-.071,.025),.024,paint,6,9,.032)
 g.rod(P(a,0,.052,-.013),P(a,0,-.157,.053),.036,paint,6,9)
 g.rod(c,P(c,0,.04,0),.027,steel,6,9)
 g.rod(c,P(c,0,.01,0),.032,graphite,6,9)
 for(let s of [-1,1]){
  let rear=V(.058*s,cycle.rim,cycle.rear)
  g.rod(rear,P(c,0,-.096,0),.014,paint,6,5)
  g.rod(rear,b,.014,paint,6,5)
  g.rod(rear,V(s*.086,.791,-.684),.008,steel,6,5)
  g.rod(V(.058,.36+s*.058,cycle.rear),V(.058,cycle.hub+s*.096,0),.008,graphite,6,5)
 }
 fender(g,cycle.rear,paint)
 g.box(0,.786,-.573,.184,.024,.411,leather,4)
 for(let i=-1;i<=1;i++)g.box(i*.061,.807,-.573,.035,.014,.403,hub,6)
 g.box(0,.765,-.785,.088,.046,.012,0xa52c22,8)
 axis(g,0,cycle.hub,0,.151,.031,steel)
 axis(g,.061,.36,cycle.rear,.022,.062,graphite,15)
 axis(g,0,.36,cycle.rear,.148,.013,steel)
 // Three enamel rings identify the municipal pool.
 const stripe=t=>P(c,0,-.083,0).lerp(P(a,0,-.071,.025),t)
 for(let j=0;j<3;j++)g.rod(stripe(.541+j*.054),stripe(.56+j*.054),.032,cream,6,9)
}
function fork(g){
 const Z=cycle.front-cycle.head,H=cycle.bar,R=cycle.reach-cycle.head
 const base=V(0,.776,.008),steer=V(0,1.027,-.084)
 for(let s of [-1,1]){
  g.tube([V(s*.06,.36,Z),V(s*.058,.494,Z-.06),V(s*.052,.673,.018),base],.017,paint,6)
  g.rod(V(s*.048,.39,Z),V(s*.03,.548,Z-.335),.006,steel,6,4)
 }
 axis(g,0,.36,Z,.154,.013,steel)
 fender(g,Z,graphite)
 g.rod(base,steer,.022,steel,6,10)
 g.rod(steer,V(0,H,R),.021,paint,6)
 axis(g,0,H,R,.535,.0113,steel)
 for(let s of [-1,1]){
  axis(g,s*cycle.grip,H,R,.132,.01397,leather,12)
  for(let a of [-1,1])axis(g,s*cycle.grip+a*.064,H,R,.005,.0158,hub)
  g.rod(V(s*.132,H,R),V(s*.159,H-.019,R+.035),.009,black,6,5)
  g.rod(V(s*.159,H-.019,R+.035),V(s*.217,H-.028,R+.041),.006,black,6,5)
  g.tube([V(s*.144,H-.01,R),V(s*.157,.956,.021),V(s*.086,.881,.054),V(0,.817,.012)],.0034,black,6,4)
 }
 g.ball(.121,H+.021,R,.031,.023,.031,hub,6,10,6)
 g.box(0,.985,-.031,.081,.053,.092,graphite,6)
 g.box(0,.985,.021,.069,.041,.017,0xffdd92,8)
}
function seat(g){
 const z=cycle.saddle
 g.rod(V(0,-.239,z),V(0,-.041,z),.0181,steel,6,8)
 g.ball(0,-.034,z-.032,.093,.034,.113,leather,6,14,7)
 g.ball(0,-.035,z+.073,.04,.025,.104,leather,6,10,5)
}
function crank(g){
 halo(g,.059,0,0,.094,.01,graphite,24)
 for(let j=0;j<5;j++){
  const angle=tau*j/5
  g.rod(V(.059,0,0),V(.059,.096*cos(angle),.096*sin(angle)),.012,steel,6,5)
 }
 for(let s of [-1,1]){
  g.rod(V(s*.082,0,0),V(s*.082,s*cycle.crank,0),.019,steel,6,7,.016)
  axis(g,s*.109,s*cycle.crank,0,.074,.009,black)
 }
}
function step(g){
 g.box(0,0,0,.112,.029,.084,graphite,6)
 for(let j=-1;j<=1;j++)g.box(0,.016,j*.027,.106,.004,.009,black,6)
 for(let s of [-1,1])g.box(0,0,.044*s,.074,.016,.004,amber,6)
}
export function bicycles(world,make,n){
 const build=(name,fn,k=1)=>{
  const g=new Batch(world)
  fn(g)
  return make('绿道骑行 · '+name,g.geo(),n*k)
 }
 const frame=build('车架',shell),tyres=build('车轮',wheel,2),bar=build('前叉',fork),post=build('鞍座',seat)
 const drive=build('曲柄',crank),pads=build('脚踏',step,2)
 const pieces=[frame,tyres,bar,post,drive,pads]
 const L=new Matrix4(),W=new Matrix4(),M=new Matrix4(),swing=new Matrix4(),turn=new Matrix4(),point=V()
 function put(i,parent,p,detail){
  const {wave,roll,bank,bar:angle}=p
  bankFrame(parent,bank,p.tilt)
  frame.setMatrixAt(i,parent)
  W.multiplyMatrices(parent,L.makeRotationX(roll).setPosition(0,.36,cycle.rear))
  tyres.setMatrixAt(2*i,W)
  M.multiplyMatrices(parent,turn.makeRotationY(angle).setPosition(0,0,cycle.head))
  bar.setMatrixAt(i,M)
  W.multiplyMatrices(M,L.makeRotationX(roll).setPosition(0,.36,cycle.front-cycle.head))
  tyres.setMatrixAt(2*i+1,W)
  W.multiplyMatrices(parent,L.makeTranslation(0,detail?p.action.saddle:.913,0))
  post.setMatrixAt(i,W)
  W.multiplyMatrices(parent,swing.makeRotationX(wave).setPosition(0,cycle.hub,0))
  drive.setMatrixAt(i,W)
  for(let j=0;j<2;j++){
   const s=j?-1:1
   W.multiplyMatrices(parent,L.makeRotationX(pedalTilt(wave,s)).setPosition(pedal(point,wave,s)))
   pads.setMatrixAt(2*i+j,W)
  }
 }
 function flush(update,n){
  for(const obj of pieces)update(obj,(obj===tyres||obj===pads)?n*2:n)
 }
 return {pieces,put,flush}
}
