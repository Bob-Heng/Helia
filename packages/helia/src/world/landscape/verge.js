// The low, drier grass band is managed differently from the salt marsh.
// Seed patches have a tide-facing edge, mown shoulders and worn crossings.
import {V,P,rng,polar,tint,pi,tau,sin,cos,mix,hypot,min,max,round} from '../../core/geo.js'
const verge=['细叶草','堤岸白花','滨海黄花','矮紫菀','结穗草']
function vergeSpecies(w){
 for(let [k,name] of verge.entries()){
  let r=rng(93637+23*k)
  w.template('草坡 · '+name,g=>{
   let bc=[0x78953f,0x78833e,0x7d9338,0x5e883d,0xa39a54][k]
   const petal=[0,0xf7eec9,0xf5bd27,0xc998cc,0xc9a567][k]
   let m=k===0?41:26
   for(let j=0;j<m;j++){
    let p=polar(V(),Math.sqrt(r())*.823,r(0,tau)),a=r(0,tau)
    const h=r(.126,.327)*(k===0?.694:k===4?1.38:1.04)
    const c=tint(bc,r(.773,1.26))
    for(let i=0;i<3;i++){
     const d=a+i*2.237,u=r(.32,1.22)
     const mid=polar(p,.069,d,h*u*.64),tip=polar(p,.118*u,d,h*u+.026)
     let v=polar(mid,.022,d+pi*.483),z=polar(mid,-.022,d+pi*.483)
     g.tri(p,z,v,tint(c,.812),9)
     g.tri(v,z,tip,tint(c,u*.23+.825),9)
    }
    if(k===0||j%3===2)continue
    let o=polar(p,.168,a,h*1.235+.146)
    g.quad(p,polar(p,.011,a+pi*.5),polar(o,.008,a+pi*.5),o,0x698238,9)
    if(k===4){
     let m=polar(o,.072,a,.128),top=polar(o,.144,a,.189)
     for(let d of [a,a+pi*.5]){
      let u=polar(m,.026,d),v=polar(m,-.026,d)
      g.tri(o,u,v,0xb9a363,9);g.tri(u,v,top,0xe3d29c,16)
     }
    }else{
     const L=k===3?8:6
     for(let n=0;n<L;n++){
      const d=a+n*tau/L
      g.tri(o,polar(o,.048,d-.376,.016),polar(o,.053,d+.373,.015),tint(petal,.97+.088*cos(d)),16)
     }
     let a0=P(o,0,.014,0)
     g.quad(polar(a0,.017,0),polar(a0,.017,pi*.5),polar(a0,.017,pi),polar(a0,.017,pi*1.5),k===2?0xa06019:0xf6b72c,16)
    }
   }
  })
 }
}
function sweep(x,z,b){
 return sin(.116*x-.079*z+.78*cos(.222*z)+b)+.51*cos(.217*x+.357*z)+.437*cos(.411*x-.33*z+b*3)
}
export function meadowEdges(w,open){
 vergeSpecies(w)
 const r=rng(197406)
 const result=verge.map(()=>0)
 function scatter(x,z,m,k,a){
  if(!open(x,z,.69*m))return false
  w.instance('park','草坡 · '+verge[k],x,.039,z,m,a,{dist:k===0?79:137,show:true})
  result[k]++
  return true
 }
 // Leave gaps at intersections and sight lines. The other side of a path
 // can have a very different pattern of flowers, depending on the field.
 for(let {pts,width,tread} of w.paths){
  if(tread===undefined)continue
  for(let j=1;j<pts.length;j++){
   const [x,z]=pts[j-1],[u,v]=pts[j],D=hypot(u-x,v-z),n=max(1,round(D/1.287))
   if(D<.1||z<118||x<562)continue
   const c=(u-x)/D,s=(v-z)/D
   for(let i=0;i<n;i++)for(let o of [-1,1]){
    let t=(i+r(.09,.93))/n,X=mix(x,u,t),Z=mix(z,v,t)
    const a=sweep(X,Z,2.217*o),b=sweep(Z,X,1.483*o)
    if(a<-.793||r()<.114)continue
    let d=(.5*width+r(.674,1.697))*o
    let k=b>.73?3:b>-.293?1:2
    scatter(X-s*d,Z+c*d,r(.386,.926),a<0||r()<.54?0:k,tau*r())
    if(a<.153)continue
    for(let l=0;l<min(4,1+a*1.23);l++){
     d=(.5*width+r(1.786,2.674+2.56*a))*o
     let off=r(-.781,.781)
     scatter(X-s*d+c*off,Z+c*d+s*off,r(.677,1.361),l===2||r()<.29?4:k,tau*r())
    }
   }
  }
 }
 // The grazed promontory stays open below the bird hides. Longer ribbons
 // of seed heads wind around its perimeter between the taller reed stands.
 const banks=[
  [913,388,976,366,6.3],[896,369,855,391,5.4],[841,378,771,354,4.1],
  [787,285,863,292,4.32],[927,279,957,241,5],[866,229,864,303,4.11],
  [813,160,740,183,5.46],[853,202,869,148,4.17],[690,271,616,291,6.51],
  [739,283,711,256,4.64],[844,407,817,399,3.9],[961,181,943,219,6.23],
  [1006,257,1037,288,4.17],[583,240,647,247,3.65],[832,485,897,496,4.41]
 ]
 for(let [i,[x,z,u,v,W]] of banks.entries()){
  let d=hypot(u-x,v-z),c=(u-x)/d,s=(v-z)/d
  for(let j=0;j<d*3.38;j++){
   let a=r(0,d),b=(r(-.64,.64)+.414*cos(a*.221+i))*W
   let X=x+a*c-b*s,Z=z+a*s+b*c,f=sweep(X,Z,1.14)
   if(f<-.683)continue
   scatter(X,Z,r(.85,1.54),f>.44?4:i%3+1,r(0,tau))
  }
 }
 return result
}
