// The shoreline is the only radial boundary. Relief is sampled in world metres
// so gullies meander across the grid and stay put during long tracking shots.
import {V,clamp,cos,sin,tau,abs,min,max,floor,mix,smooth,tint,hypot} from '../../core/geo.js'
const ease=t=>t*t*t*(t*(6*t-15)+10)
const blend=(a,b,t)=>smooth(clamp((t-a)/(b-a)))
const hash=(x,z)=>{
 let h=Math.imul(x,19702939)^Math.imul(z,1092313579)
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 return ((h^(h>>>16))>>>0)/2147483648-1
}
function noise(x,z,L){
 x/=L;z/=L
 let i=floor(x),j=floor(z),a=ease(x-i),b=ease(z-j)
 return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)
}
function mass(t,mid,width){
 const q=clamp(1-abs(t-mid)/width)
 return q*q*(3-2*q)
}
function tone(base,tintColor,q){
 const val=k=>Math.round(mix((base>>k)&255,(tintColor>>k)&255,q))
 return val(16)<<16|val(8)<<8|val(0)
}
const field=(x,z)=>{
 // Broad haunches, carved channels and low ridges, with a small transverse warp.
 let U=.77*x+.639*z,V=.77*z-.639*x
 const u=U+46*noise(U-62,V,264)+16*noise(U,V+695,92)
 const v=V+51*noise(V,U+473,352)+18*noise(U-181,V+433,156)
 const region=.45+.58*noise(u,v,551)+.187*noise(v,u,318)
 const ledge=1-abs(noise(u*1.023+52,v*.823+480,148))
 const cliff=noise(u*.779,-v-46,85)*.59+noise(v,-u,47)*.266+noise(u,v-311,26)*.122+noise(u-93,v+6,16)*.067
 const river=abs(noise(u+266,v-113,227)+.27*noise(v,u,107))
 const quantity=.13+.77*clamp(region)+(.101+region*.137)*ledge+.192*cliff
 return [quantity*(.866+.134*blend(.003,.278,river)),region,cliff,river]
}
export function relief(w,coast,sea){
 const N=1812,M=111
 const ridge=w.chunk('offshore','岚脊 · 潮沟与山麓',g=>{
  const n=N+1,V0=[]
  const starts=Array.from({length:n},(_,j)=>{
   let a=j*tau/N,X=cos(a),Z=sin(a)
   return {a,X,Z,shore:coast(a),water:sea(a)}
  })
  g.grid(N,M,(u,v,i,j)=>{
   const {X,Z,shore,water}=starts[i]
   // Variable angular & radial samples near shore keep the benches and sea wall legible.
   const off=j===0?-9:j===1?3:j===2?12:12+(v-2/M)*(1048+1692*v)
   const R=shore+off,xx=R*X,zz=R*Z
   const [q,region,cliff,river]=field(xx,zz)
   const d=off+(shore-1601-688*water)*blend(26,795,off)
   const a0=216+104*noise(xx,zz,387)
   const a1=180*noise(zz+874,xx,402)
   const bank=9+9*noise(zz-444,xx,134)+12*cliff
   const upper=mass(d,412+a0*.31,433+a0*.373)*198
   const middle=mass(d,928+a1,692+a0*.14)*327
   const far=mass(d,1680+a1*.57,884)*425
   const spine=mass(d,2328+a1,757)*486
   const height=blend(-6,51,off)*max(.4,bank+q*(upper+middle+far+spine)*(.85+.16*region)+cliff*cragHeight(d))
   const fold=1-.218*blend(48,220,height)
   let h=-3.7+height*fold*.819*(1-.944*water)*blend(0,46,off)
   // Long slopes gives way to smaller ridges, then broken ground.
   h+=blend(9,56,h)*(3.27*noise(zz-84,xx,21)+1.59*noise(xx,zz,13)+hash(i%N,j)*1.88)
   if(j<3)h=[-9,-1.12,.79+cliff*3.9][j]-4*water
   else h-=water*(7+10*noise(xx,zz,120))
   V0.push({h,region,cliff,river,off})
   return V(xx,h,zz)
  },(u,v,i,j)=>{
   const {h,region,cliff,river,off}=V0[j*n+i]
   // Colour the valley bottoms, rock faces and exposed grasses separately.
   const A=V0[j*n+(i===0?N-1:i-1)],B=V0[j*n+(i===N?1:i+1)]
   const K=V0[n*max(0,j-1)+i],L=V0[n*min(M,j+1)+i]
   const slope=hypot((A.h-B.h)/((off+1576)*2*tau/N),(K.h-L.h)/max(2,L.off-K.off))
   let base=tone(0x214634,0x617239,clamp(.297+cliff*.57+region*.333))
   base=tone(base,0x655d50,.869*blend(.579,1.517,slope))
   if(river<.045)base=tone(base,0x20423a,.28)
   if(h<4)base=tone(0x8c765a,0x39593c,blend(.317,4,h))
   return tint(tone(base,0x486675,.561*blend(58,1735,off)),.964+hash(i%N,j)*.139+.107*cliff)
  },32,true)
 },{noShadow:true})
 if(w.visitor)ridge.userData.reliefGrid=[N,M]
}
function cragHeight(d){return 5.8+min(9.41,Math.sqrt(max(0,d))*.424)}
