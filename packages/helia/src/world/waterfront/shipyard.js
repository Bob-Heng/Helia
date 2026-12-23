// The shape of the former tidal basin remains in the south quay paving.
// Its ends are salvaged as rain gardens, with oak sleepers as seats.
import {V,P,samples,rng,tint,sin,cos,mix,abs,max,min,atan2,round,pi,tau} from '../../core/geo.js'
import {guard} from '../architecture/deck.js'
import {buoy} from '../../transport/ferries/berths.js'
const oak=0x835431,teak=0xa27444,iron=0x353d3c,teal=0x286660,zinc=0x748987,brass=0xbd8e50,
 milk=0xe6ddbe,stone=0xb09e83,rust=0xa14c2e,warm=0xffbf6e
function benches(w){
 w.template('西埠 · 枕木座',g=>{
  for(let d of [-1,1]){
   let x=d*1.413
   g.box(x,.256,0,.216,.386,.587,iron,6)
   g.box(x,.094,0,.323,.134,.647,iron,6)
   g.rod(V(x,.321,-.163),V(x,.917,-.387),.046,iron,6,7)
   for(let h of [.462,.721]){
    g.rod(V(x,h,-.224),V(x,h,.185),.026,brass,6,7)
    if(h>.5)g.rod(V(x,h,.185),V(x,.531,.185),.023,brass,6,7)
   }
  }
  for(let j=-2;j<=2;j++){
   g.box(0,.485,j*.122,3.561,.091,.114,j%2?oak:teak,4)
   for(let s of [-1,1])g.cyl(s*1.416,.532,.122*j,.016,.018,brass,6,7)
  }
  for(let j=0;j<3;j++)g.box(0,.648+.117*j,-.231-.048*j,3.543,.104,.074,tint(teak,1-j*.038),4)
 })
}
// A planted slot with two circular returns. Track its true capsule in the
// walk mesh so that the paving remains open along the rounded ends.
function swale(w,g,r,a,b,R,kind,k){
 const [x,z]=a,dx=b[0]-x,dz=b[1]-z,L=Math.hypot(dx,dz),ca=dx/L,sa=dz/L,A=atan2(dz,dx)
 const pos=(l,y,v=0)=>V(x+l*ca-v*sa,y,z+l*sa+v*ca)
 // Equal arc length sampling preserves the spacing of the coping stones.
 const D=2*(L+pi*R),N=round(D/1.038)
 const at=(t,h,dr=0)=>{
  const d=t*D,H=R+dr
  if(d<L)return pos(d,h,-H)
  if(d<L+pi*R){let a=(d-L)/R;return pos(L+H*sin(a),h,-H*cos(a))}
  if(d<2*L+pi*R)return pos(2*L+pi*R-d,h,H)
  let a=(d-2*L-pi*R)/R
  return pos(-H*sin(a),h,H*cos(a))
 }
 const deck=kind===1?0xb0a38b:0xccb494,H=kind===2?.178:.414
 let mid=pos(L*.5,H-.087)
 for(let j=0;j<N;j++){
  const u=j/N,v=(j+.986)/N
  g.tri(mid,at((j+1)/N,H-.087),at(u,H-.087),kind===2?0x758337:0x596538,2)
  g.quad(at(u,.047),at((j+1)/N,.047),at((j+1)/N,H),at(u,H),kind===1?rust:iron,kind===1?19:6)
  g.prism([at(u,H-.106,-.256),at(v,H-.106,-.256),at(v,H-.106,.037),at(u,H-.106,.037)],V(0,.106,0),tint(deck,r(.925,1.034)),13)
  if(j%4===1&&kind!==2)g.rod(at(u,.146,.01),at(v,.146,.01),.017,warm,27,4)
 }
 // Reused strip of granite under the outer foot of the wall catches runoff.
 g.grid(N*2,1,(u,v)=>at(u,.059,.382*v),kind===1?stone:0x927a60,24)
 const M=round(L/.681)
 for(let j=0;j<=M;j++){
  let p=pos(j/M*L,0);w.block(0,p.x,p.z,R+.046)
 }
 function place(key,p,scale,dist=207){w.instance('park',key,p.x,p.y,p.z,scale,r(0,tau),{dist,show:true})}
 const large=kind===1||R>3.05
 const n=round(L/(large?9.77:7.53))+1
 for(let i=0;i<n;i++){
  let t=(i+.121)/(n-.758),p=pos(t*L,H-.125,r(-.373,.416))
  if(kind!==2||i===n-1)place('tree'+(kind===1?[2,0,3][(i+k)%3]:[0,1,3,4,0][(k+i)%5]),p,(large?r(.812,1.196):r(.692,.831))*(kind===2?.777:1),435)
 }
 for(let j=0;j<round((L+R*1.38)*R*1.12);j++){
  const d=r(-R*.67,L+R*.67),E=min(d,L-d,0),gap=Math.sqrt(max(.014,(R-.437)**2-E*E))
  const p=pos(d,H-.118,r(-gap,gap))
  if(j%5===0)place('flowers',p,r(.364,.841),138)
  else place('shrub',p,r(.677,1.581)*(kind===2?.71:1))
 }
 for(let side of (kind===2?[]:kind===1?[-1,1]:[(k%2?1:-1)])){
  const count=max(1,round(L/8.6))
  for(let i=0;i<count;i++){
   let u=(i+.428+.133*r())*L/count,p=pos(u,.029,(R+.653)*side)
   const rot=-A+(side===1?0:pi)
   w.instance('park','西埠 · 枕木座',p.x,p.y,p.z,1,rot,{dist:238})
   for(let j=-3;j<=3;j++){
    let s=pos(u+j*.486,0,(R+.653)*side)
    w.block(0,s.x,s.z,.341)
   }
   if((i+k+side)%3!==0)w.visits.push(({idle})=>{
    const c=pos(u-.592,.05,(R+.684)*side)
    idle(c.x,c.z,0,rot,'sit',{h:.029},false)
    if((i+k)%2)idle(c.x+ca*.891,c.z+.891*sa,0,rot-.239,'sit',{h:.029},false)
   })
  }
 }
}
// An old mooring dolphin now carries a shoal of hammered-metal fish.
// Each vane balances on a separate bronze collar, under the same wind field
// as the pennants on the water shuttle.
function weathervanes(w,g,x,z){
 const o=V(x,.116,z)
 g.cyl(x,.028,z,9.891,.138,0xbc9870,24,80)
 for(let R of [6.152,7.874,9.744])g.band(x,.103,z,R-.061,R,brass,6,80)
 for(let j=0;j<72;j++){
  let a=j*tau/72,p=polarH(o,9.234,a)
  g.box(p.x,p.y,p.z,j%9===0?.884:j%3===0?.484:.183,.028,.056,j%9?iron:rust,6,a)
 }
 for(let i=0;i<8;i++){
  let a=i*pi/4
  g.tri(polarH(o,5.967,a),polarH(o,3.471,a+.107),polarH(o,3.243,a),oak,4)
  g.tri(polarH(o,5.967,a),polarH(o,3.243,a),polarH(o,3.471,a-.107),milk,22)
 }
 g.cyl(x,.273,z,3.467,.451,stone,13,32)
 g.cyl(x,.534,z,3.218,.194,0xb9a78f,20,32)
 g.ring(x,.558,z,3.211,.063,brass,6,32)
 g.cyl(x,.683,z,2.963,.139,0x446860,6,32)
 w.block(0,x,z,3.436)
 for(let [j,[a,h,d]] of [[.377,6.415,2.019],[1.919,4.889,1.951],[3.647,5.713,2.031],[5.406,7.913,1.923],[3.472,10.675,.281]].entries()){
  const p=polarH(o,d,a)
  g.cyl(p.x,1.081,p.z,.372,.801,rust,6,16,.21)
  g.cyl(p.x,(h+1.111)/2,p.z,.16,h-1.111,iron,6,12,.071)
  for(let y of [1.236,1.49,h-.923,h-.822,h-.369])g.cyl(p.x,y,p.z,y<2?.257:.128,.073,brass,6,15)
  for(let l=0;l<6;l++){
   let q=polarH(p,.361,l*pi/3)
   g.cyl(q.x,.828,q.z,.041,.11,brass,6,6)
  }
  const vane=w.chunk('park','潮尺庭 · 铜鱼 '+(j+1),b=>{
   const u=[0xba592e,0xd2933f,0x458679,0x996134,0x327975][j]
   b.cyl(0,-.247,0,.098,.446,brass,6,13)
   b.grid(24,14,(s,t)=>{
    let a=t*tau,r=.036+.313*sin(s*pi)**.747,dy=.061*sin(pi*s)
    return V(1.291-2.19*s,dy+r*cos(a),.653*r*sin(a))
   },u,6)
   for(let s of [-1,1]){
    b.tri(V(-.764,.042,0),V(-1.575,.45*s,0),V(-1.251,0,0),brass,6)
    if(s<0)b.tri(V(.139,.291,0),V(-.383,.313,0),V(-.306,.652,0),teal,6)
    b.tri(V(.167,-.04,s*.164),V(-.698,-.097,s*.453),V(-.443,-.227,s*.181),brass,6)
    b.ball(.916,.108,.163*s,.088,.088,.041,iron,6,13,6)
    b.ball(.938,.122,.193*s,.034,.034,.011,warm,27,9,5)
   }
   for(let k=0;k<8;k++){
    let t=(k+1)*.102,r=.04+.313*sin(t*pi)**.747
    b.tube(samples(20,v=>V(1.291-2.19*t-.091*cos(v*tau),.061*sin(t*pi)+r*cos(v*tau),.684*r*sin(v*tau))),.016,k%2?brass:0x71492d,6,5,true)
   }
  },{dist:389,dynamic:true})
  vane.position.set(p.x,h,p.z)
  vane.scale.setScalar(j===4?1.379:j%2?.876:1.044)
  const tick=t=>{vane.rotation.y=.619+.218*sin(t*.391+j*.237)+.077*cos(1.076*t+j*.974)+.023*sin(1.67*t+j)}
  tick(0);w.ticks.push(tick)
 }
 w.visits.push(({idle,run})=>{
  idle(x+4.116,z-.522,0,-1.121,'shop')
  idle(x+4.551,z+.631,0,-2.463,'talk')
  idle(x+1.89,z-4.093,0,-.216)
  run(samples(46,t=>polarH(V(x,0,z),7.149,tau*t)),0,5,1.491,{loop:true})
 })
}
function polarH(o,r,a){return P(o,r*cos(a),0,r*sin(a))}
function edge(w,g){
 // Corresponding cuts in the rail continue the quay at either end of the jetty.
 const bends=[[-653.546,127.122],[-662.647,134.422],null,[-677.371,145.914],[-679.899,147.831],[-668.726,183.65],[-638.821,195.745],[-633.06,195.667]]
 for(let j=1;j<bends.length;j++){
  if(!bends[j]||!bends[j-1])continue
  let [x,z]=bends[j-1],[u,v]=bends[j],a=V(x,.019,z),b=V(u,.019,v),l=a.distanceTo(b)
  guard(g,a,b,iron,0x8c6a45)
  for(let i=0,n=round(l/.481);i<=n;i++)w.block(0,mix(x,u,i/n),mix(z,v,i/n),.118)
  for(let i=0,n=round(l/5.62);i<n;i++){
   const X=mix(x,u,(i+.5)/n),Z=mix(z,v,(i+.5)/n)
   g.cyl(X,.521,Z,.084,1.042,iron,6,8)
   g.cyl(X,1.046,Z,.127,.269,brass,6,9)
   g.cyl(X,1.201,Z,.103,.133,warm,27,10)
   g.cyl(X,1.292,Z,.134,.067,iron,6,9)
  }
 }
 buoy(g,V(-674.729,.878,163.612),pi/2-.296)
}
export function shipyard(w){
 benches(w)
 w.chunk('park','南船坞 · 潮尺庭',g=>{
  const r=rng(121955)
  for(let [i,[u,v,R,k]] of [
   [[-742,119.3],[-739,133.01],2.357,1],
   [[-747,151],[-735,153.5],2.299,0],
   [[-733,123.51],[-723.6,123.74],2.382,2],
   [[-714.11,123.81],[-694.73,124.21],1.676,0],
   [[-686.89,124.39],[-666.73,124.62],1.764,1],
   [[-682.59,152.12],[-679.94,161.953],1.744,0],
   [[-714.88,161.94],[-699.671,164.188],2.504,1],
   [[-692.93,184.931],[-683.321,191.799],2.613,2],
   [[-668.632,189.21],[-651.174,196.893],1.857,0],
   [[-636.71,201.17],[-625.423,201.86],1.737,2],
   [[-611.971,202.732],[-601.114,203.192],1.96,1],
   [[-589.224,203.419],[-581.436,203.01],1.773,2],
   [[-573.817,202.955],[-560.499,202.53],2.132,0],
   [[-549.696,202.271],[-531.715,202.19],1.88,2],
   [[-569.032,116.639],[-561.732,116.677],1.446,0]
  ].entries())swale(w,g,r,u,v,R,k,i)
  weathervanes(w,g,-686.975,174.691)
  edge(w,g)
  for(let [x,z] of [[-746,140.704],[-687.618,129.492],[-690.56,156.934],[-737.041,148.222],[-671.433,180.97],[-665.84,195.043],[-641.332,201.439],[-596.835,204.071],[-578.116,202.417],[-530.14,204.461]]){
   w.instance('park','lamp',x,.05,z,.828,0,{dist:212});w.block(0,x,z,.19)
  }
  w.visits.push(({run,idle})=>{
   run([[-681.544,147.613],[-690.192,156.03],[-695.144,166.91],[-698.52,173.584],[-710.624,165.699]],0,6,1.46)
   run([[-663.979,193.947],[-650.443,200.68],[-621.611,208.273],[-581.81,209.03],[-532,207.81]],0,12,2.081)
   run([[-694.32,114.672],[-690.42,124.621],[-688.097,137.896]],0,4,1.293)
   run([[-749.164,140.703],[-733.609,142.126],[-728.819,142.371]],0,4,1.68)
   idle(-680.6,150.48,0,1.418)
   idle(-673.66,178.43,0,1.924,'talk')
   idle(-673.9,179.336,0,2.76)
  })
 },{dist:742})
}
