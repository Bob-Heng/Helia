// A traveller pulls a two-wheel case through the station. Solve the shoulder,
// elbow and wrist to the grip. In turn the height of that grip determines the
// tilt that keeps both tyres on the platform. All lengths are in metres.
import {Quaternion,Matrix4} from 'three'
import {V,clamp,tau,sin,cos,pi,samples} from '../../core/geo.js'
export const axle={length:.988,forward:.078,radius:.0375,half:.133}
export const rolling=k=>k==='willow'||k==='copper'
export function journey(o){
 if(!o.route||o.stairs||o.p.y!==10.2||o.p.z> -568)return null
 // Two services, two travel parties. The long through routes are used so
 // that an arriving passenger does not turn back at a platform edge.
 if(o.p.x< -24&&o.p.x> -36&&o.s===3&&o.bag&&o.travel>21)return 'willow'
 if(o.p.x<1&&o.p.x> -18&&o.s===11&&o.travel>72&&o.speed<1.12)return 'copper'
 return null
}

export function cabinCase(g,k,simple=false){
 const leaf=k==='willow'
 const shell=leaf?0x235e57:0x9f482c,accent=leaf?0x407e72:0xc1784e
 const ink=0x192227,trim=0x96836a,rim=0xaaa8a0,label=0xe1c9a2
 const {length:H,forward:D,radius:R,half:B}=axle
 const y=-H+.304
 if(simple)g.box(0,y,-.012,.319,.474,.194,shell,4)
 else{
  // Rounded shell, compression ribs, rubber welt, paired zipper tabs.
  const power=x=>Math.abs(x)<1e-8?0:Math.sign(x)*Math.pow(Math.abs(x),.244)
  const surface=(u,v)=>V(.165*power(cos(u*tau))*power(sin(v*pi)),
   y-.252*power(cos(v*pi)),-.019+.102*power(sin(u*tau))*power(sin(v*pi)))
  g.grid(40,32,surface,shell,4,true)
  for(let side of [-1,1]){
   for(let j=-3;j<=3;j++){
    let x=j*.038
    const path=samples(16,u=>V(x,y+(u-.5)*.413,-.019+side*(.099+.0034*sin(u*pi))))
    g.tube(path,t=>.0072*(.238+.762*Math.pow(Math.max(0,sin(t*pi)),.327)),accent,4,8)
   }
   const z=-.019+side*.0052
   g.tube(samples(96,t=>V(.166*power(cos(t*tau)),y+.252*power(sin(t*tau)),z)),.0049,ink,4,6)
   const h=y+.098+side*.046
   g.box(-.165,h,z,.012,.028,.012,trim,6)
   g.rod(V(-.167,h,z),V(-.177,h-.051,z+side*.013),.0048,rim,6,6)
  }
  g.box(.031,y+.161,-.12,.084,.031,.006,trim,6)
  for(let j=-2;j<=2;j++)g.box(.03+j*.012,y+.161,-.125,.005,.016,.003,ink,6)
  g.box(.032,y-.116,-.123,.127,.064,.003,label,0,-.022)
  for(let j=0;j<13;j++)g.box(-.014+j*.0068,y-.119,-.126,.0014+.001*(j%3),.033,.001,ink)
  g.box(.074,y-.108,-.126,.023,.034,.002,accent)
  for(let side of [-1,1])g.box(side*.144,y-.218,-.019,.037,.044,.154,ink,4)
 }
 for(let s of [-1,1]){
  const x=s*B
  // The handle runs across the case. The broad edge rolls along the path.
  g.rod(V(x-.012,-H,D),V(x+.012,-H,D),R,ink,4,20)
  g.rod(V(x-.014,-H,D),V(x+.014,-H,D),R*.619,rim,6,16)
  g.rod(V(x-.015,-H,D),V(x+.015,-H,D),R*.273,ink,4,12)
  g.box(x,-H+.057,D-.012,.028,.106,.037,ink,4)
  const a=.078*s
  g.rod(V(a,y+.223,0),V(a,-.019,0),.009,rim,6,10)
  g.rod(V(a,y+.224,0),V(a,-.232,0),.0122,trim,6,10)
  g.box(a,-.23,0,.023,.019,.021,ink,4)
  g.box(a,-.014,0,.021,.033,.021,ink,4)
 }
 g.rod(V(-.085,0,0),V(.085,0,0),.00925,ink,4,20)
 g.box(0,.0073,0,.048,.0036,.01,trim,6)
}
export function caseRig(p,m,q,set){
 const shoulder=V(),elbow=V(),wrist=V(),target=V(),pole=V(),ray=V(),temp=V()
 const A=p[4].distanceTo(p[5]),B=p[5].distanceTo(p[6])
 const f=clamp(B/.265,.845,1.07)
 const z=V(0,0,1),spin=new Quaternion(),side=new Quaternion().setFromAxisAngle(V(0,1,0),-pi*.5)
 const neutral=new Quaternion().setFromUnitVectors(V().subVectors(p[6],p[5]).normalize(),
    V(-.054,-cos(.146),sin(.146)).normalize())
 const ref=V(-.0595*f,-.111*f+.00961,.011*f),off=V(),turn=new Quaternion()
 function align(i,a,b){
  q[i].setFromUnitVectors(temp.subVectors(p[i+1],p[i]).normalize(),ray.subVectors(b,a).normalize())
  set(i,i===4?1:i-1)
 }
 return function tow(action){
  shoulder.copy(p[4]).applyMatrix4(m[1])
  const t=action.time,seed=action.seed
  // Turn the grip through the hand so the long axis runs across the palm.
  // A little rotation around the bar follows the lead shoulder, while
  // the two loaded wheels take most of the vertical impulse of a step.
  const lead=shoulder.z-p[4].z,load=shoulder.y-p[4].y+.071
  const pitch=.305+.102*Math.tanh(-15.83*lead+.137*cos(2.446*t+seed))
  spin.copy(side).multiply(turn.setFromAxisAngle(z,pitch))
  off.copy(ref).applyQuaternion(spin)
  target.set(.369+.006*sin(2.11*t+seed),p[4].y-.929*(A+B)-.046,-.086+.016*cos(2.456*t+seed))
  target.z+=.113*lead
  target.y+=.137*load+.00273*cos(2*action.angle-.406)
  wrist.copy(target).sub(off)
  const d2=(wrist.x-shoulder.x)**2+(wrist.z-shoulder.z)**2
  const limit=shoulder.y-Math.sqrt(Math.max(.024,(A+B-.009)**2-d2))
  wrist.y=.5*(wrist.y+limit+Math.hypot(wrist.y-limit,.013))
  ray.subVectors(wrist,shoulder)
  const d=ray.length(),k=.5*(d+(A*A-B*B)/d)
  ray.normalize()
  pole.set(.739,.029,-1)
  pole.addScaledVector(ray,-ray.dot(pole)).normalize()
  elbow.copy(shoulder).addScaledVector(ray,k).addScaledVector(pole,Math.sqrt(Math.max(0,A*A-k*k)))
  align(4,shoulder,elbow);align(5,elbow,wrist)
  q[6].copy(spin).multiply(neutral)
  set(6,5)
 }
}
const matrix=new Matrix4()
export function rollCase(point){
 const {length,forward,radius}=axle
 const theta=Math.acos(clamp((point.y-radius-.004)/Math.hypot(length,forward),-.995,.995))+Math.atan2(forward,length)
 return matrix.makeRotationX(theta).setPosition(point)
}
