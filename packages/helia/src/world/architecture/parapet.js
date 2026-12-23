import {V,P,polar,samples,rng,lerp,tint,pi,tau,cos,sin,mix,abs,min,max,round,clamp} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
// Bougainvillea on the south parapet. Foliage uses bent pairs of triangles around a
// midrib. Three thin bracts and a small group of cream flowers share a pedicel.
export function bracts(g,j){
 const r=rng(5901+103*j)
 const dark=[0x3f7536,0x36663f,0x417744,0x437741][j]
 const pink=[0xd95552,0xe27e62,0xbf325e,0xffefc3][j]
 for(let i=0;i<10;i++){
  const u=r(-.647,.647),h=r(.42,1.499),a=r(0,tau),phase=r(0,2),w=r(-.411,.411),len=r(.236,.475)
  const path=t=>V(u+t*w+.103*sin(4.3*t+a),.277*sin(pi*min(1,t*1.74))-h*t*t+.018*sin(t*11+a),t*len+.161*sin(pi*t))
  g.tube(samples(11,path),t=>mix(.012,.003,t),0x706035,4,5)
  for(let k=1;k<15;k++){
   let t=k/15,p=path(t),angle=a+k*2.39,dx=cos(angle),dz=sin(angle)
   let q=P(p,dx*.173,-.021+.088*sin(k+a),dz*.129),d=r(.049,.083),rise=r(.021,.069)
   let m=lerp(p,q,.53),v=P(m,0,rise,0)
   let color=tint(k%4===0?0x68943c:dark,r(.81,1.27))
   for(let s of [-1,1]){
    let wing=P(m,dz*s*d,.011,-dx*s*d)
    g.quad(p,wing,q,v,s===1?color:tint(color,.92),9)
   }
   if(r()>(k>5?.342:.183))continue
   let b=P(q,0,.011,.027)
   g.rod(p,b,.0037,0x72713c,9,4)
   for(let s=0;s<3;s++){
    const theta=angle+s*tau/3,d=.051+.011*cos(phase+i)
    let m=P(b,d*cos(theta),.038,d*sin(theta)),b1=P(m,-.032*sin(theta),.016,.032*cos(theta)),b2=P(m,.031*sin(theta),.024,-.031*cos(theta))
    let tip=P(b,1.64*d*cos(theta),.064,1.64*d*sin(theta))
    g.tri(b,b1,tip,tint(pink,r(.926,1.14)),16)
    g.tri(b,tip,b2,tint(pink,r(.77,1.05)),16)
    g.rod(b,P(b,.007*cos(theta),.032,.007*sin(theta)),.0043,0xffdb86,16,4,.009)
   }
  }
 }
}
function parapet(w){
 w.template('阳台 · 挂架',g=>{
  const iron=0x3e4742,wood=0x966334
  for(let x of [-.627,.627]){
   g.box(x,-.186,-.162,.038,.402,.041,iron,6)
   g.box(x,-.37,.018,.041,.041,.427,iron,6)
   g.box(x,-.271,.214,.041,.228,.041,iron,6)
   g.rod(V(x,-.667,-.261),V(x,-.36,.196),.025,iron,6,6)
  }
  g.box(0,-.167,0,1.511,.33,.352,0x66543d,13)
  for(let t=0;t<4;t++)g.box(0,-.074-t*.077,.176,1.507,.059,.039,wood,4)
  g.box(0,-.106,-.245,1.552,.053,.237,iron,6)
  g.box(0,-.026,.003,1.613,.077,.394,0xac7548,4)
  g.box(0,.018,.005,1.514,.02,.331,0x4b4234,2)
  g.rod(V(-.796,.044,-.069),V(.796,.044,-.069),.015,iron,6,6)
  for(let k=-2;k<=2;k++)g.rod(V(k*.294,.044,-.069),V(k*.294,.039,.046),.007,iron,6,5)
 })
 for(let k=0;k<4;k++)w.template('三角梅 '+k,g=>bracts(g,k))
 const r=rng(506),B=(x,y,z,a,s,j)=>{
  w.instance('park','阳台 · 挂架',x,y,z,1,-a,{dist:148})
  w.instance('park','三角梅 '+j,x,y+.045,z,s,-a,{dist:122,show:true})
 }
 // Pairs cluster at column lines. The crossing remains open in the middle for views along the alley.
 for(let sign of [-1,1]){
  let a=sign>0?0:pi,z=144-sign*5.92
  for(let x of [-130.99,-123.32,-121.725,-118.387,-110.414,-108.818,-107.228,-103.421,-96.888,-95.285]){
   if(sign<0&&x===-118.387||sign>0&&x===-103.421)continue
   let scale=r(.691,1.29),k=(round(5*abs(x))+3*(sign+1))%4
   B(x,6.834,z,a,scale,k)
  }
 }
 for(let x of [-126.8,-100])for(let side of [-1,1]){
  let a=-side*pi/2
  for(let j of [-1,1]){
   let k=round(r(0,2.49))
   B(x+side*2.117,6.826,144+4.95*j,a,.994,k)
   if(x===-100&&j===-1)B(x+side*2.117,6.826,144+3.364*j,a,.851,(k+1)%4)
  }
 }
 w.chunk('park','榕屿里 · 桥底梁与灌溉',g=>{
  for(let x of [-126.8,-100]){
   for(let s of [-1,1]){
    const X=x+1.731*s
    for(let h of [5.408,5.517])g.box(X,h,144,.137,.031,12.51,0x764328,4)
    g.box(X,5.466,144,.061,.117,12.51,0x5e4536,6)
    for(let j=-4;j<=4;j++){
     let z=144+j*1.292
     g.box(X,5.466,z,.303,.091,.164,0x393a33,6)
     for(let d of [-1,1])g.cyl(X+d*.1,5.419,z,.029,.048,0x99896e,6,6)
     if(j%2===0){
      g.cyl(X,5.382,z,.159,.067,0x544235,6,15)
      g.cyl(X,5.347,z,.138,.018,0xffd093,27,15)
     }
     if(s===1)g.box(x,5.449,z,3.349,.108,.114,0x6f5334,4)
    }
    let line=[V(X,5.381,137.681),V(X,5.381,150.105),V(X,5.219,150.105),V(X,5.219,149.976)]
    g.tube(line,.022,0x3b4745,6,8)
   }
  }
  for(let s of [-1,1]){
   let z=144+s*6.184
   for(let [x,e] of [[-132,-128.7],[-124.9,-102],[-98.1,-94]]){
    let n=round((e-x)/1.51)
    g.rod(V(x,6.778,z),V(e,6.778,z),.019,0x365147,6,6)
    for(let j=0;j<=n;j++){
     let a=mix(x,e,j/n)
     g.rod(V(a,6.661,z),V(a,6.778,z),.016,0x735740,6,6)
    }
   }
  }
 },{dist:91})
}
export function plantedShelves(w){parapet(w)}
