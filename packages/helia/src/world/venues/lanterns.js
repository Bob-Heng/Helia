import {Mesh,Quaternion,Euler} from 'three'
// Lantern street. The village lots are on several bearings. Each messenger
// line runs to two real brackets, or to a freestanding mast at the square.
import {V,P,lerp,polar,samples,rng,tint,sin,cos,min,round,hypot,pi,tau,clamp} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const charcoal=0x352724,iron=0x364341,bronze=0xc0874d,brass=0xe0a355,teak=0x885534,red=0x9c3020,
 milk=0xf5dfbd,orange=0xe65328,jade=0x22614f,silk=0xd45530
function shell(g,pattern=0){
  // Wire loop, rain cap and collar. Attachment datum is +.542 above the cap.
  g.cyl(0,.277,0,.017,.453,charcoal,6,8)
  g.tube(samples(16,t=>V(.051*cos(t*tau),.54+.051*sin(t*tau),0)),.013,bronze,6,7,true)
  g.cyl(0,.095,0,.084,.179,iron,6,13,.053)
  for(let j of [0,1]){
   const y=-.972*j
   g.cyl(0,y,0,.216,.108,red,4,24)
   g.cyl(0,y+.027,0,.223,.016,brass,6,24)
   g.cyl(0,y-.044,0,.222,.015,bronze,6,24)
  }
  const lantern=(u,t,d=0)=>{
   const a=tau*u,b=t*pi
   const r=(.201+.222*sin(b)**.758)*(1+.008*sin(16*a)+.007*sin(36*b))+d
   return V(r*cos(a),-.92+.868*t,r*sin(a))
  }
  g.grid(56,34,(u,t)=>lantern(u,t),(u,t)=>tint([orange,0xe9652c,0xe46831,0xd94524][pattern],.839+.173*sin(t*pi)+.019*cos(10*pi*u+2*sin(t*pi))),5,true)
  for(let j=0;j<16;j++)g.tube(samples(17,t=>lantern(j/16,t,.002)),.0053,0xb6461f,4,5)
  for(let j=1;j<13;j++){
   let p=lantern(0,j/13,.001)
   g.ring(0,p.y,0,p.x,.0087,j%3?0xc84920:red,28,28,1,4)
  }

  g.cyl(0,-1.05,0,.034,.108,charcoal,6,10,.04)
  if(pattern===0)return
  // A narrow screenprint is laid directly on the curved paper. One side
  // faces the pier and one faces the old market, both follow the ribs.
  const ink=pattern===2?0x9c361d:0xa13e22
  for(let h of [0,.5]){
   const at=(x,y)=>lantern(h+x/2.676,.5+y/.868,.0051)
   const stripe=(f,r,col)=>g.tube(samples(26,t=>at(...f(t))),r,col,28,6)
   if(pattern===2){
    // The tide house mark, a crescent above two interrupted wave lines.
    const circle=(u,v)=>{
     let k=(u-.5)*pi*2
     let rx=.126*(1-.131*v),ry=.134*(1-.106*v)
     return at(rx*cos(k),.046+ry*sin(k))
    }
    g.grid(38,1,circle,ink,28,true)
    const moon=(u,v)=>{
     let a=-1.376+u*2.752
     return at(-.097*cos(a)+v*.05*cos(a)**2,.047+.103*sin(a))
    }
    g.grid(37,3,moon,ink,28)
    for(let j of [0,1])stripe(t=>[(t-.5)*(.402-.082*j),-.124-.046*j+.016*sin(t*tau*1.127+.915*j)],.0064,ink)
   }
   for(let j of [-1,1]){
    let y=j*.309
    for(let q=0;q<5;q++){
     const arc=(t,u)=>lantern(h+(q+t)/10,.5+(y+j*(.034*sin(pi*t)+.009*u))/.868,.0053)
     g.grid(13,1,arc,pattern===3?0x82351f:0x9e4320,28)
    }
   }
  }
}
function fringe(g){
 g.ball(0,-.049,0,.061,.067,.061,jade,6,17,10)
 g.cyl(0,-.015,0,.033,.047,charcoal,6,13)
 g.cyl(0,-.127,0,.074,.098,brass,6,17,.052)
 for(let j of [-.16,-.14,-.107])g.ring(0,j,0,.065,.0061,bronze,6,18,1,5)
 g.cyl(0,-.286,0,.083,.237,red,28,21,.068)
 for(let i=0;i<31;i++){
  const a=tau*i/31,tone=i%5===0?0xc28a42:i%3?silk:red
  const drape=t=>polar(V(.013*t*t,-.163-(.256+.025*cos(2.193*i))*t,.011*t*t),.061+t*(.027+.012*sin(3*a)+.013*t),a+.081*t*sin(4*a))
  g.tube(samples(5,drape),i%5?.007:.0051,tone,28,5)
 }
}
export function lanternKit(w){
 w.template('橘灯',g=>{
  shell(g)
  g.cyl(0,-1.086,0,.051,.128,charcoal,6,10,.033)
  g.ball(0,-1.139,0,.069,.071,.071,jade,6,13,8)
  g.cyl(0,-1.22,0,.075,.113,brass,6,13,.059)
  g.cyl(0,-1.408,0,.111,.283,red,28,14,.071)
  for(let j=0;j<13;j++){
   const a=tau*j/13
   g.rod(polar(V(0,-1.268,0),.068,a),polar(V(0,-1.538-.036*cos(j),0),.116,a),.009,j%2?silk:red,28,5,.006)
  }

 })
 w.pendantParts={lights:[0,1,2,3].map(i=>w.template('灯街 · 纱罩 '+i,g=>shell(g,i)).geo),tassel:w.template('灯街 · 绢穗',fringe).geo}
}
// Steady-state response to a few waves of sea breeze. Stagger the gusts
// in space, not by a random independent phase per lamp. The silk knot
// rides the bottom of its own shade and responds on a shorter period.
function hang(w,p,m,i,j){
 const pattern=(i+2*j)%6===0?2:(i+3*j)%5===1?1:(i+j)%5===2?3:0
 const shell=new Mesh(w.pendantParts.lights[pattern],w.material('main'))
 const fringe=new Mesh(w.pendantParts.tassel,w.material('main'))
 const label=(i+1)+'-'+(j+1)
 w.add(shell,'park','灯街 · 纱罩 '+label,{dynamic:true,dist:221})
 w.add(fringe,'park','灯街 · 绢穗 '+label,{dynamic:true,dist:174})
 const yaw=(i+j)%2?.062:-.076
 shell.scale.setScalar(m)
 fringe.scale.setScalar(m)
 const q=new Quaternion(),e=new Euler(),offset=V(),knot=V()
 const resonance=Math.sqrt(9.81/(1.044*m)),freq=Math.sqrt(9.81/(.296*m))
 const drift=sin(4.37*i+j*11.02)*.172
 const air=[
  [1.17,.025,.009,.214*p.x-.086*p.z+drift],
  [2.04,.014,-.011,-.327*p.z+.188*p.x+.713],
  [3.72,.0057,.0031,.379*p.x-.224*p.z+drift+.817]
 ]
 const filter=(speed,loss,delay)=>air.map(([omega,u,v,phase])=>{
  const r=omega/speed,travel=Math.atan2(2*r*loss,1-r*r)
  const gain=1/hypot(1-r*r,2*r*loss)
  return [omega,u*gain,v*gain,phase-travel-delay*omega]
 })
 const base=filter(resonance,.341,0),threads=filter(freq,.258,.104)
 const z=V(0,1,0)
 function update(t){
  let sx=.007,sz=.018,fx=.017,fz=.052
  for(let k=0;k<3;k++){
   const [omega,u,v,b]=base[k],[,f,h,d]=threads[k]
   const c=sin(omega*t+b),l=sin(omega*t+d)
   sz+=u*c;sx+=v*c
   fz+=2.557*f*l;fx+=2.016*h*l
  }
  q.setFromAxisAngle(z,yaw+.058*sin(t*1.763+p.x*.171-p.z*.213+drift))
  shell.quaternion.setFromEuler(e.set(sx,0,sz,'ZXY')).multiply(q)
  shell.position.copy(p).sub(offset.set(0,.54*m,0).applyQuaternion(shell.quaternion))
  knot.copy(shell.position).add(offset.set(0,-1.091*m,0).applyQuaternion(shell.quaternion))
  fringe.position.copy(knot)
  fringe.quaternion.setFromEuler(e.set(fx+.419*sx,0,fz+.31*sz,'ZXY')).multiply(q)
 }
 update(0);w.ticks.push(update)
 return {p,m,shell,fringe,pattern,update}
}
const strings=[
 [810,819,813],[820,819,813],[830,819,842],[840,846,842],[850,846,842],[860,871,868],
 [870,871,868],[880,871,894],[894,898,894],
 [908,898,-115.64],[918,922,-114.52],[927,922,-113.376],[940,950,-111.63],[950,950,-110.376],
 [816,816,822],[825,816,822],[834,843,822],[844,843,851],[853,843,851],
 [912,902,902],[925,931,935],[935,931,935],[946,957,935],[955,957,965]
]
function attach(w,g,X,index,s,high){
 if(index<0){
  // The open south frontage is a low, timber signal line instead of a fictitious wall.
  const z=index
  g.cyl(X,.304,z,.274,.497,0x765d44,13,11,.221)
  g.cyl(X,high*.5,z,.141,high+.246,teak,4,12,.107)
  for(let y of [.641,.768,high-.557,high-.061,high+.098])g.cyl(X,y,z,.167,.088,iron,6,13)
  g.cyl(X,high+.187,z,.213,.173,bronze,6,12,.051)
  g.rod(V(X,high-.533,z),V(X,high,z-.364),.043,iron,6,6)
  g.box(X,high,z-.157,.093,.099,.464,iron,6)
  w.block(0,X,z,.262)
  return [V(X,high,z-.399),V(X,high,z)]
 }
 const q=w.districts.find(o=>o.x===index&&o.z<0&&o.z> -170&&(o.x!==902||Math.sign(cos(o.angle))===-s))
 if(!q)throw Error('Unpaired light at '+X+' / '+index)
 const {x,z,W,D}=q,angle=q.angle+(Math.sign(cos(q.angle))===-s?0:pi),f=shopFrame(g,V(x,0,z),angle)
 const dx=clamp((X-x+sin(angle)*D/2)/cos(angle),-.5*W+.887,.5*W-.887)
 const hook=f.map(dx,high,D/2+.813),wall=f.map(dx,high,D/2+.122)
 f.box(dx,high-.186,D/2+.176,.257,.778,.179,iron,6)
 f.box(dx,high-.113,D/2+.477,.161,.123,.773,teak,4)
 g.rod(f.map(dx,high-.468,D/2+.246),P(hook,0,-.122,0),.038,bronze,6,8)
 g.rod(wall,hook,.046,iron,6,9)
 for(let j of [-1,1]){
  let a=f.map(dx,high-.029+j*.171,D/2+.224)
  g.rod(a,f.map(dx,high-.029+j*.171,D/2+.312),.048,bronze,6,7)
 }
 return [hook,wall]
}
export function canopies(w,g){
 const r=rng(52139)
 w.festoons=[]
 for(let [i,[X,left,right]] of strings.entries()){
  const [a,A]=attach(w,g,X,left,-1,r(5.853,6.291)),[b,B]=attach(w,g,X,right,1,r(5.688,6.114))
  const L=a.distanceTo(b),sag=min(1.071,.063*L),d=Math.cosh(.962)-1
  const f=t=>P(lerp(a,b,t),.138*sin(pi*t),sag*(Math.cosh(.962*(2*t-1))-1-d)/d,0)
  const n=clamp(round(L/2.733),3,7),h=r(.671,.817)
  g.tube(samples(44,f),.0275,charcoal,6,7)
  for(let [q,Q] of [[a,A],[b,B]]){
   g.tube(samples(20,t=>P(q,0,.086*cos(t*tau),.086*sin(t*tau))),.017,bronze,6,7,true)
   if(Q.z<0&&Math.abs(Q.z-q.z)<.41)g.rod(Q,q,.038,iron,6,7)
   g.rod(q,lerp(q,f(.5),.513/L),.05,bronze,6,7)
  }
  let row={a,b,A,B,lamps:[]};w.festoons.push(row)
  for(let j=0;j<n;j++){
   const u=(j+1)/(n+1),m=h*(j%2?.967:1),p=f(u)
   // Thread each pendant ring on the true catenary at the hanging position.
   const lamp=hang(w,p,m,i,j)
   g.rod(f(u-.118/L),f(u+.118/L),.031,bronze,6,7)
   row.lamps.push(lamp)
  }
 }
}
