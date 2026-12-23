// The two legs of a cycle path meet on a broad turn, away from the
// station throat and the foot of each bridge. Stations are distances
// along the *built* edge curves, not distances on a straight chord.
import {CatmullRomCurve3} from 'three'
import {V,pi,cos,sin,abs,atan2,clamp,min,max,mix,smooth} from '../../core/geo.js'
const courses=[
 // path origin X/Z, first/last metre, turn radius, cruising speed, riders
 [-25.11,10,7,198,2.58,3.68,3],
 [25.11,10,19,201,2.58,3.91,3],
 [-257,-329,27,168,2.47,3.79,2],
 [-83,-207,6,114,2.19,3.47,1],
 [72,-225,169,290,2.27,3.66,1],
 [-315,289,179,259,2.22,3.71,1],
 [-315,289,8,107,2.15,3.85,1],
 [-735,-202,52,125,2.85,3.86,2],
 [-388,72,7,172,3.27,3.97,2],
 [-903,-306,8,177,2.45,3.67,2],
 [0,-400,99,281,3.37,4.13,2],
 [-222,-523,196,276,3.05,3.62,1],
 [-356,-490,179,295,2.79,3.56,1],
 [397,79,301,365,2.99,3.62,1],
 [423,-227,99,229,2.83,4.02,1],
 [503,-364,70,243,2.04,3.53,2],
 [789,-311,376,441,2.82,3.95,1],
 [496,-375,264,346,2.82,3.79,1],
 [640,86,63,337,2.96,3.99,2],
 [785,-122,155,207,2.26,3.42,2]
]
const mod=(x,n)=>(x%n+n)%n
const wrap=a=>atan2(sin(a),cos(a))
function circuit(w,[x,z,a,b,R,speed]){
 const road=w.paths.find(p=>abs(p.pts[0][0]-x)<.036&&abs(p.pts[0][1]-z)<.036&&p.width>=6)
 if(!road&&abs(x)!==25.11)throw Error('Missing park edge '+x+' '+z)
 const line=new CatmullRomCurve3((road?.pts??[[x,z],[x,z+208]]).map(([i,j])=>V(i,0,j)))
 line.arcLengthDivisions=2048
 const L=line.getLength(),points=[]
 function put(d,side,front){
  const centre=line.getPointAt(d/L),u=line.getTangentAt(d/L)
  const p=centre.addScaledVector(u,front)
  p.x+=side*u.z;p.z-=side*u.x
  // Skirt the ginkgo beside the western stair, leaving enough room
  // to enter the opposite side of the promenade without a sudden turn.
  if(x===-25.11&&p.x<-26)p.x-=.764*smooth(clamp(1-abs(p.z-80.5)/10.79))
  points.push(p)
 }
 for(const s of [1,-1]){
  const count=Math.ceil((b-a)*2.85),turn=Math.ceil(pi*R*3)
  for(let j=0;j<count;j++)put(mix(s===1?a:b,s===1?b:a,j/count),s*R,0)
  for(let j=0;j<turn;j++)put(s===1?b:a,s*R*cos(pi*j/turn),s*R*sin(pi*j/turn))
 }
 // Approximate the approach to a bend by a gradual curvature transition.
 // Also suppress very short tangents at the original survey vertices.
 const n=points.length
 for(let k=0;k<5;k++){
  const q=points.map((p,i)=>p.clone().multiplyScalar(.54).addScaledVector(points[(i+1)%n],.23).addScaledVector(points[(i+n-1)%n],.23))
  for(let i=0;i<n;i++)points[i]=q[i]
 }
 const profile=road?.grade
 if(profile)for(const p of points){
  let best=Infinity
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j],dx=b.x-a.x,dz=b.z-a.z
   const f=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz))
   const d=(p.x-a.x-dx*f)**2+(p.z-a.z-dz*f)**2
   if(d<best){best=d;p.y=mix(a.y,b.y,f)}
  }
 }
 const turnSpeed=Math.sqrt(R*2.08)
 const yaw=i=>{
  const l=points[mod(i-1,n)],r=points[mod(i+1,n)]
  return atan2(r.x-l.x,r.z-l.z)
 }
 for(const [i,p] of points.entries()){
  p.yaw=yaw(i)
  const before=points[mod(i-2,n)],after=points[mod(i+2,n)]
  p.tilt=-atan2(after.y-before.y,Math.hypot(after.x-before.x,after.z-before.z))
  p.arc=wrap(yaw(i+2)-yaw(i-2))/max(.1,before.distanceTo(after))
  p.v=mix(speed,turnSpeed,smooth(clamp((abs(p.arc)*R-.13)/.667)))
 }
 // Brake over several metres, coast around the end and pick up the pace
 // on the return. Integrate absolute wheel distance separately from time.
 for(let i=0;i<n;i++){
  let p=points[i]
  for(let j=1;j<26;j++){
   const v=mix(turnSpeed,speed,smooth(j/26))
   if(points[mod(i-j,n)].v<=turnSpeed+.005||points[mod(i+j,n)].v<=turnSpeed+.005)p.v=min(v,p.v)
  }
 }
 points.push(Object.assign(points[0].clone(),{yaw:points[0].yaw,arc:points[0].arc,tilt:points[0].tilt,v:points[0].v}))
 let metres=0,duration=0
 for(const [i,p] of points.entries()){
  if(i){
   const q=points[i-1],ds=p.distanceTo(q)
   metres+=ds;duration+=2*ds/(p.v+q.v)
  }
  p.d=metres;p.t=duration
 }
 const centre=V()
 for(const p of points)centre.add(p)
 centre.divideScalar(n+1)
 const radius=max(...points.map(p=>p.distanceTo(centre)))+1.5
 return {points,speed,metres,duration,centre,radius,bridge:!!profile}
}
export function cycleways(w,folk){
 const riders=folk.filter(o=>o.mode==='cycle')
 // Population varies with the length of usable sidewalks. Assign each
 // rider to exactly one loop and balance headways by time on the loop.
 const lanes=courses.map(c=>circuit(w,c))
 const slots=courses.map(c=>c[6])
 let extra=riders.length-slots.reduce((a,b)=>a+b,0)
 while(extra!==0){
  let k=-1,best=-Infinity
  for(let j=0;j<slots.length;j++){
   if(extra<0&&!slots[j])continue
   const value=extra>0?lanes[j].duration/(slots[j]+1):slots[j]/lanes[j].duration
   if(value>best){best=value;k=j}
  }
  const d=Math.sign(extra);slots[k]+=d;extra-=d
 }
 let at=0
 for(let [i,lane] of lanes.entries()){
  const n=slots[i]
  for(let j=0;j<n;j++){
   const o=riders[at++]
   const offset=(j+.189+.367*(1+sin(11.17*i+3.18))*.5)*lane.duration/n
   Object.assign(o,{p:lane.centre,bridge:lane.bridge,loop:true,route:lane.points,travel:lane.metres,radius:lane.radius,speed:lane.speed,start:lane.speed*offset,circuit:lane})
  }
 }
 if(at!==riders.length)throw Error('Check cycleway assignments '+riders.length)
}
export function bicycleAt(o,t,p){
 const {points,metres,duration}=o.circuit,time=t+o.start/o.speed
 const loop=Math.floor(time/duration),u=clamp(time-duration*loop,0,duration)
 let a=0,b=points.length-1
 while(b-a>1){
  const k=(a+b)>>1
  if(points[k].t<u)a=k;else b=k
 }
 const l=points[a],r=points[b],f=clamp((u-l.t)/(r.t-l.t))
 const v=mix(l.v,r.v,f),arc=mix(l.arc,r.arc,f)
 const steering=2*Math.atan(arc*.548*o.scale)
 p.lerpVectors(l,r,f)
 p.rot=l.yaw+wrap(r.yaw-l.yaw)*f-steering*.5
 p.bank=clamp(-Math.atan(v*v*arc/9.81),-.312,.312)
 p.tilt=mix(l.tilt,r.tilt,f)
 p.bar=steering
 p.speed=v
 p.swing=1;p.pivot=0
 const travel=(metres*loop+mix(l.d,r.d,f))/o.scale
 p.roll=travel/.36+o.phase
 p.wave=travel*1.13+o.phase
}
