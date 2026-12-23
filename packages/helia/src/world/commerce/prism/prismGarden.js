import {V,P,pi,tau,sin,cos,hypot,mix,min,max,abs,round,sqrt,samples,rng,smooth} from '../../../core/geo.js'
import {bounds,polyBlock,perimeter} from '../../../core/polygon.js'
import {roundRect,circle,shopFrame,bead,forEdge,rim,glazedEdge,slab,brass,pale,chalk,cream,black,glow,oak} from '../retailKit.js'
import {prism} from '../../layout/mallPlan.js'
const dark=0x254641,porcelain=0xf5f0de,blue=0x417981,bronze=0xab8057,antique=0x614131
// Sawtooth street widens into two lower atria. The crossovers switch
// sides on each landing, kept as part of the structural floor itself.
export function shoppingVoids(t){
 if(t.p!==prism)return []
 let spans={
  '5':[[-182.46,-151.534,-11.36,2.824,.1],[-146.33,-104.555,-10.886,2.376,1.5]],
  '9.5':[[-178.23,-139.583,-10.674,1.381,2.74],[-134.584,-109.136,-9.778,2.042,4.12]],
  '14':[[-170.225,-119.316,-9.561,1.873,1.011]]
 }[t.y]
 return spans?spans.map(([x,X,z,Z,phase])=>{
  const pts=[],shape=roundRect(x,X,z,Z,9.1,8)
  forEdge(shape,([x,z],[X,Z],l)=>{
   const n=Math.ceil(l/1.385)
   for(let i=0;i<n;i++){
    const a=mix(x,X,i/n),b=mix(z,Z,i/n)
    pts.push([a+1.584*sin(b*.21+phase),b+.78*sin(.159*a+phase)])
   }
  })
  return pts
 }):[]
}
function columns(w,g,t){
 const {H,y,top,i,layer}=t
 const deep=y===-9.5
 const pins=[
  [-182.84,-34.696],[-159.588,-34.982],[-136.34,-35.076],[-105.115,-34.615],
  [-183.34,-12.691],[-163.524,-13.58],[-132.154,-13.285],[-103.74,-12.632],
  [-184.66,4.303],[-164.744,4.224],[-135.986,4.168],[-102.771,4.384]
 ]
 for(let [j,[x,z]] of pins.entries()){
  if(deep&&j>=4&&j!==5&&j!==6||y>=27&&j>=8)continue
  const ri=(y===0?.49:.368)*(j%3===0?1.156:1)
  const foot=y<0?blue:y===0?bronze:dark
  const l=H-.296
  g.cyl(x,y+l/2,z,ri,l,porcelain,23,14,ri*.835)
  g.cyl(x,y+.219,z,ri+.104,.434,foot,6,14,ri+.065)
  g.cyl(x,y+l-.498,z,ri*.838,.978,bronze,4,14,ri+.516)
  for(let [h,r] of [[.376,ri+.089],[l-1.065,ri*.868],[l-.666,ri+.017]])g.ring(x,y+h,z,r,.028,glow,27,16,1,5)
  for(let k=0;k<11;k++){
   const a=k*tau/11,r=ri*.985
   g.rod(V(x+r*cos(a),y+.152,z+r*sin(a)),V(x+r*.894*cos(a),y+l-.849,z+r*.894*sin(a)),.024,brass,6,5)
  }
  w.block(y,x,z,ri+.099)
 }
}
function streetRing(g,shape,y,i){
 const centre=bounds(shape)
 const rib=(o,s,h)=>V(centre.x+(o[0]-centre.x)*(1+s/centre.r),y+h,centre.z+(o[1]-centre.z)*(1+s/centre.d))
 const curve=(t,h)=>[...shape,shape[0]].map(o=>rib(o,t,h))
 g.tube(curve(.11,-.184),.091,brass,6,6,true)
 g.tube(curve(.13,-.31),.041,glow,27,6,true)
 g.tube(curve(.451,-.458),.054,dark,6,5,true)
 const strip=(a,b,c,d,col,k=6)=>g.grid(shape.length,1,(u,v,j)=>rib(shape[j%shape.length],v?a:b,v?c:d),col,k,true)
 strip(.097,.449,-.096,-.372,0x668679)
 strip(.45,.72,-.431,-.234,oak,4)
 for(let j=0;j<shape.length;j++){
  const q=shape[j]
  if((j+i)%5===0){
   const p=rib(q,.238,-.246)
   g.rod(p,P(p,0,-.336,0),.008,brass,6,4)
   g.ball(p.x,p.y-.372,p.z,.091,.146,.091,0xffdb88,27,6,4)
  }
  if((j+i)%6===0){
   let p=rib(q,-.052,-.084)
   if(i===5||i===3)g.w.instance('park','shrub',p.x,p.y,p.z,.507,i+j,{dist:88,retail:'PB'})
  }
 }
}
function lights(w,g,t){
 const {H,y,top,i}=t
 const high=y+H-.436
 const cut=(z,x,X,k,rows)=>{
  for(let j=0;j<rows;j++){
   const h=high-.036*j,u=z+.261*j
   g.box((x+X)/2,h,u,X-x,.081,.118,k===0?dark:k===1?brass:0xd6bc86,6)
   g.box((x+X)/2,h-.059,u,X-x-.167,.044,.058,glow,27)
  }
  for(let x0=x+1.281;x0<X-.196;x0+=3.62){
   g.cyl(x0,high-.134,z,.114,.203,dark,6,8)
   g.cyl(x0,high-.249,z,.088,.035,glow,27,8)
  }
 }
 cut(-33.195,-185,-103,1,2)
 cut(-14.391,-184,-103,0,1)
 if(y!==-9.5){
  const z=i<8?3.661:2.204
  cut(z,-182,-106,1,1)
  if(y===0||y===5||y===9.5){
   // Narrow oak ribs on the soffit, only outside the larger opening above.
   for(let m=-181;m<=-105;m++){
    const h=.214+.104*sin(m*.214+i)
    g.box(m,high-h*.5,6.381,.137,h,4.178,oak,4)
   }
  }else if(y!==14){
   for(let i=0;i<9;i++){
    const z=-10.784+1.263*i
    g.box(-144,high,z,75.861,.091,.218,i%2?0x936443:0xb48764,4)
    if(i%4===1)g.box(-144,high-.069,z,75.343,.063,.081,glow,27)
   }
  }
 }
}

function hangingGarden(w,g){
 const x=-144,z=-24.5
 const stone=circle(x,z,9.726,3.866,56)
 slab(g,-9.197,stone,[],0x889d94,23,.296,chalk,23,brass)
 slab(g,-9.133,circle(x,z,9.368,3.498,56),[],0x2a8178,36,.058)
 bead(g,stone,-9.185,.065,brass,6)
 polyBlock(w,-9.5,stone)
 for(let k=0;k<5;k++){
  const t=k/5
  g.ring(x-4.31,-9.108,z,.384+1.824*t,.016,0xb8f3dd,27,39,.66,5)
  g.ring(x+3.87,-9.101,z-.44,.273+.97*t,.012,0x8ce5c1,27,24,.83,4)
 }
 for(let side of [-1,1]){
  for(let j=0;j<2;j++){
   const X=x+side*(8.05+j*.854),Z=z+side*(-1.634+j*1.868)
   g.cyl(X,-9.031,Z,1.07,.33,dark,13,16,.759)
   g.cyl(X,-8.79,Z,.93,.21,0x527143,9,16,.88)
   w.instance('concourse','tree'+(j+(side>0?1:2)),X,-8.711,Z,.61+j*.263,j*.411,{retail:'PB',dist:123})
   for(let u=0;u<6;u++){
    const t=tau*u/6
    w.instance('concourse',u%2===0?'shrub':'flowers',X+.65*cos(t),-8.702,Z+.65*sin(t),.753,u,{dist:91,retail:'PB'})
   }
  }
 }
}
// A pair of light sails wind up from the water. Each scale has a brushed
// spine, a fold, a silvered inner face and a coloured outer face.
function glider(g){
 const centre=t=>V(-144+3.417*sin(t*6.3-.912),-8.174+t*43.671,-24.5+1.018*cos(t*9.41+.728))
 const point=(t,a,r,h=0)=>{const o=centre(t);return P(o,r*cos(a)*1.136,h,r*sin(a)*.768)}
 const f=t=>1.317+1.976*sin(pi*t)**.771-.676*sin(t*22.4)
 for(let s of [-1,1]){
  const A=t=>t*10.073+pi*.5*s,R=t=>point(t,A(t),f(t))
  g.tube(samples(127,R),.064,brass,6,7)
  g.tube(samples(127,t=>P(R(t),0,-.099,0)),.016,glow,27,5)
  const n=63
  const colours=[0x237467,0x396c76,0x75bcac,0xf3df8b,0xd1a36d,0x5ca795]
  for(let i=0;i<n;i++){
   const t=i/n,phase=(i*5+(s>0?1:4))%6,a=A(t),r=f(t),h=sin(pi*t)
   const p=R(t),tip=point(t,a-.711,r+.893*h,2.121+.946*h)
   const m=point(t,a-.719,r+.91*h,.837+h*.181)
   const q=point(t,a-.293,r+1.183*h,1.019+h*.332)
   const v=point(t,a-.162,r+.091*h,1.622+h*.627)
   const c=colours[phase]
   g.tri(p,q,m,c,6);g.tri(m,q,tip,i%3===0?glow:c,i%3===0?27:25)
   g.tri(p,q,v,i%6===3?0xf7e8b8:0xcad4b4,6);g.tri(v,q,tip,c,6)
   g.rod(p,q,.021,brass,6,4);g.rod(q,tip,.021,glow,27,4)
   if(i%3===2){
    const s=point(t,a,r+.416,-.751)
    g.rod(p,s,.006,brass,6,4)
    g.ball(s.x,s.y,s.z,.078,.196,.078,0xffe194,27,8,5)
   }
  }
 }
 for(let j=0;j<14;j++){
  const a=tau*j/14,t=.77+.21*cos(5*a)
  const u=point(.981,a,5.046),v=point(t,a,f(t))
  g.rod(v,u,.011,0x999e92,6,4)
  g.rod(u,V(u.x,40.826,u.z),.012,brass,6,4)
 }
}
function lensRoof(w,g){
 const X=-144,Z=-24.491
 const pt=(a,r=1,h=0)=>{
  const blend=(.953+.099*cos(3*a-.492))
  // Hold the low edge clear of the promenade on the west side.
  const h0=40.937-5.492*r*r+(2.216*cos(a)+1.218*sin(3*a-.784))*r**3
  const rise=.5*(h0+34.617+hypot(h0-34.617,.876))
  return V(X+24.311*r*blend*cos(a),rise+h,Z+10.871*r*blend*sin(a))
 }
 const weave=(t,spin=0)=>samples(46,a=>pt(t+spin*a,.051+.949*a))
 for(let j=0;j<=6;j++){
  const r=.051+j*.949/6
  g.tube(samples(98,t=>pt(t*tau,r)),j===6?.201:.061,brass,6,7,true)
  if(j===0||j===6)g.tube(samples(98,t=>pt(t*tau,r,-.137)),.059,glow,27,6,true)
 }
 for(let j=0;j<48;j++){
  const a=j*tau/48
  for(let s of [-1,1])g.tube(weave(a,s*.669),j%4?.037:.066,j%4?porcelain:satinGold,6,5)
  if(j%6===0){
   const p=pt(a),q=V(p.x,31.469,p.z)
   g.rod(q,p,.212,brass,6,9,.135)
   for(let s of [-1,1])g.rod(P(q,0,2.432,0),pt(a+s*.128),.091,porcelain,6,6,.067)
   w.block(31.5,q.x,q.z,.206)
  }
  g.grid(3,9,(u,v)=>pt(a+tau*u/48,.051+.949*v,.056),j%5===0?0x4a717a:0x8cbdba,j%5===0?7:25)
 }
}
const satinGold=0xd8bc87

// Tapered shades sweep out above the long promenade. The larger louvres
// face the water, shorter runs turn into the northern office forecourt.
function sunFolds(g){
 let wings=[
  [-191.364,-129.344,1,1],[-122.936,-96.631,1,-1],
  [-190.251,-130.48,-1,-1],[-122.439,-96.441,-1,1]
 ]
 for(let [x,X,side,flip] of wings){
  let small=X-x<35
  const z=side===1?10:-43.5
  function pt(t,v,h=0){
   const a=flip>0?t:1-t
   const wave=sin(pi*t),f=sin(pi*t)**.693
   const over=wave**.756*(.914+.086*sin(4*pi*t))
   const low=4.757+5.443*wave+2.118*sin(3.62*pi*a)*f+1.282*a
   const high=(18.492+(small?3:9.882)*a)*(.679+.322*cos(a*4.97))*f+2.118
   const fold=1.187*sin(v*pi)*sin(t*pi+.348)
   const bridge=4.779+v*1.618+1.196*sin(4.877*t+v*2)
   return V(mix(x,X,t)+(v-.4)*3.84*f*flip,low+v*high+h,z+side*(.315+bridge*over*(1-v*.854)+fold*.615))
  }
  for(let r=0;r<4;r++){
   const v=r/3,pts=samples(66,t=>pt(t,v))
   g.tube(pts,r===0?.197:.089,porcelain,6,7)
   g.tube(pts.map(o=>P(o,0,-.102,side*.161)),.027,glow,27,5)
  }
  g.grid(68,4,(u,v)=>pt(u,v*.138-.038,.026),0xc8a16d,6)
  const n=small?29:61
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+.924)/n
   const m=i%5===1,tilt=.5+.5*sin(a*13.74+side*3.46)
   const fold=(u,v)=>P(pt(mix(a,b,u),v),0,0,u*side*(.21+.75*tilt)*sin(pi*v))
   const fin=(u,v)=>fold(u,.068+v*.936)
   g.grid(2,9,(u,v)=>fin(u*(m?.954:.58+.323*tilt),v),i%8<2?0xe5d6b5:m?blue:porcelain,m?7:13)
   g.tube(samples(9,t=>fin(0,t)),.046,bronze,6,5)
   if(i%2===0){
    g.tube(samples(9,t=>fin(m?.962:.58+.328*tilt,t)),.024,m?0x7fceba:glow,27,4)
   }
   if(i%4===0){
    for(let v of [0,1]){
     const o=pt(a,v)
     g.rod(o,V(o.x,o.y+.801,z-.32*side),.093,brass,6,6)
    }
   }
  }
 }
}
function roofGarden(w,g){
 const y=31.5
 for(let [x,z,rx,rz] of [[-180.22,-32,4.122,2.481],[-177.125,-6.012,6.052,2.819],[-146.847,-4.654,9.728,2.014],[-109.16,-6.653,6.209,2.227],[-108.081,-35.418,4.619,2.341]]){
  let b=roundRect(x-rx,x+rx,z-rz,z+rz,3.616)
  slab(g,y+.54,b,[],0xb97946,33,.533,porcelain,13,brass)
  bead(g,b,y+.487,.054,brass,6)
  const q=roundRect(x-rx+.638,x+rx-.638,z-rz+.631,z+rz-.631,3.321)
  slab(g,y+.71,q,[],0x476845,9,.164,dark,6,dark)
  polyBlock(w,y,b)
  const n=round(rx*.538)
  for(let i=0;i<n;i++){
   const u=x+.7*rx*(2*(i+.5)/n-1)
   w.instance('park','tree'+(i+2)%5,u,y+.704,z,.59+.137*cos(i),i*1.874,{retail:'PB',dist:235})
   for(let v of [-.735,.692]){
    w.instance('park','shrub',u,y+.715,z+v,1,i,{retail:'PB',dist:147})
    w.instance('park','flowers',u+.877,y+.757,z+v,.859,i,{retail:'PB',dist:97})
   }
  }
 }
}
export function prismGarden(w,levels){
 for(const t of levels){
  const {y,H,edge,layer,extra}=t
  w.chunk(layer,prism.name+' · '+t.code+' 结构与光带',g=>{
   if(y<31.5){columns(w,g,t);lights(w,g,t)}
   else roofGarden(w,g)
   for(let a of extra)streetRing(g,a,y+.018,t.i)
   if(t.hole)streetRing(g,t.hole,y+.023,t.i)
   if(y===-9.5)hangingGarden(w,g)
  },{retail:'PB',mall:true,dist:182})
 }
 w.chunk('park','折光湾 · 风帆',g=>glider(g),{retail:'PB',dist:174})
 w.chunk('park','折光湾 · 水镜穹顶',g=>lensRoof(w,g),{retail:'PB',dist:478})
 w.chunk('park','折光湾 · 开合百叶',g=>sunFolds(g),{retail:'PB',dist:629})
}
