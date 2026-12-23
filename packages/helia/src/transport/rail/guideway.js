// Solar Loop. The guideway is sampled by running distance. Divide each
// expansion bay into an integral number of plinths, including the closing span.
import {V,P,lerp,samples,pi,tau,cos,sin,abs,round} from '../../core/geo.js'
const seat=0x35434a,alloy=0x768585,dark=0x2c3235,steel=0x4c585a,signal=0xffc956,sleeper=0x838b85
export function viaduct(w,line){
 const {at,half}=line,L=half*2
 const per=48,bays=round(L/31.2),S=L/bays,spacing=S/per
 const railFrame=d=>{
  let p=at(d),t=at(d+.071).sub(at(d-.071)).normalize()
  return {p,angle:Math.atan2(t.z,t.x),point:(z,h)=>P(p,-t.z*z,h,t.x*z)}
 }
 w.template('海环线 · 弹性轨枕',g=>{
  g.box(0,-.145,0,.234,.081,2.472,sleeper,20)
  for(let s of [-1,1]){
   const z=s*.784
   g.box(0,-.101,z,.196,.04,.429,seat,6)
   for(let a of [-1,1]){
    let x=a*.076,q=z+a*.147
    g.rod(V(-x,-.063,q),V(x,-.063,q),.031,alloy,6,6)
    g.box(0,-.061,q,.072,.043,.081,steel,6)
   }
  }
 })
 w.template('海环线 · 电缆托座',g=>{
  for(let sign of [-1,1]){
   let s=sign*1.534
   g.box(0,-.138,s,.348,.111,.383,seat,6)
   g.box(0,-.051,s,.224,.124,.299,alloy,6)
   g.box(0,-.048,1.795*sign,.117,.311,.443,steel,6)
   g.box(0,-.274,1.966*sign,.17,.421,.121,steel,6)
   g.box(0,-.359,1.773*sign,.16,.181,.369,seat,6)
   g.box(0,-.516,1.946*sign,.175,.146,.137,signal,6)
   for(let x of [-.068,.068])g.cyl(x,.014,s,.029,.036,dark,6,6)
  }
 })
 for(let j=0;j<bays;j++)for(let k=0;k<per;k++){
  let d=j*S+(k+.5)*spacing,{p,angle}=railFrame(d)
  w.instance('sky','海环线 · 弹性轨枕',p.x,p.y,p.z,1,-angle,{dist:182})
  if(k%4===0)w.instance('sky','海环线 · 电缆托座',p.x,p.y,p.z,1,-angle,{dist:215})
 }
 // Independent chord lengths reduce the curve error at the tangent transitions.
 for(let j=0;j<bays;j++){
  const A=j*S
  const way=samples(per,u=>railFrame(A+u*S))
  w.chunk('sky','海环线 · 钢轨与缝 '+(j+1),g=>{
   for(let s of [-1,1]){
    const strip=(x,h,w,t,c,k=6)=>{
     const f=(v,height,z)=>v.point(s*z,height)
     for(let i=0;i<per;i++){
      let v=way[i],a=way[i+1]
      g.quad(f(v,h,x-w),f(v,h,x+w),f(a,h,x+w),f(a,h,x-w),c,k)
      if(t)for(let d of [x-w,x+w])g.quad(f(v,h,d),f(v,h-t,d),f(a,h-t,d),f(a,h,d),steel,k)
     }
    }
    strip(.784,-.021,.074,.043,0xb8c9c9)
    strip(.784,-.066,.088,.048,0x46575a)
    strip(1.377,-.114,.043,.044,alloy)
    strip(1.608,-.101,.081,.045,steel)
    const start=way[0].point(s*1.269,-.31)
    const finish=railFrame(A+.084).point(s*1.269,-.31)
    g.rod(way[0].point(s*1.864,-.37),way[0].point(s*1.267,-1.718),.065,alloy,6,7)
    g.rod(start,finish,.137,steel,6,6)
    for(let i=0;i<4;i++){
     const d=A+S*(.071+.25*i)
     const a=railFrame(d-.372),b=railFrame(d+.372)
     g.rod(a.point(s*1.998,-.282),b.point(s*1.998,-.282),.051,i===0?signal:0xeed9ba,5,6)
     for(let v of [a,b])g.rod(v.point(s*1.998,-.284),v.point(s*1.66,-.272),.047,seat,6,7)
    }
    g.tube(way.map(q=>q.point(s*1.443,-1.297)),.054,0x54716e,6,7)
   }
  },{dist:571})
 }
 w.stats.guideway={bays,spacing,plinths:bays*per,length:L}
}
