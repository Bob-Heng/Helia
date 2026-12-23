// At the edge of the exhibition district an old boarding house shares a
// drying yard with a small, open workshop. The four print blocks in
// tools/textures/indigo.mjs have physical scale and an unprinted hem on all sides.
import {V,P,S,polar,rng,tint,samples,pi,tau,sin,cos,hypot,min,max,abs,floor,round,clamp} from '../../core/geo.js'
import {textileReader,printNames} from './samplebook.js'
import {polygon} from '../landscape/shores.js'
import {shopFrame} from '../commerce/shops.js'
const ink=0x293234,indigo=0x224263,wood=0x925c33,umber=0x69442f,bamboo=0xb78241,raw=0xca9b61,
 metal=0x455853,enamel=0xede5c8,copper=0xb45f3a,bronze=0xb98d52,hemp=0xcbbc87,ceramic=0x567266,water=0x192c3b
// Warp threads at the rail are fixed. Lower sections travel later and farther.
// The drop is integrated from segment lengths to keep the bottom edge inextensible.
export function clothProfile(a,u,v){
 const {x,seed,tail}=a
 const phase=seed+v*2.69
 const pleat=sin(tau*u*2.61+phase)+.327*sin(34.3*u-phase)
 const z=(.104+.026*pleat)*v+.155*v*v*sin(5.84*v+seed)+.164*tail*v*v*v
 const p=(u-.5)*x+.046*v*sin(2.61*v+seed)
 return [p,z]
}
function oneBolt(w,p,a,h,x,motif,i,rand){
 const m=32,n=25,seed=rand(0,tau),tail=rand(-.27,.98)
 const spec={x,h,seed,tail},drop=[]
 const step=h/m
 for(let j=0;j<=m;j++){
  const row=drop[j]=[]
  for(let u=0;u<=n;u++){
   const [X,Z]=clothProfile(spec,u/n,j/m)
   row.push(V(X,0,Z))
  }
  // Contract the projected width as the pleats grow. Reintegrating the
  // perpendicular warp prevents a woven panel stretching like rubber.
  const mid=(row[0].x+row[n].x)*.5
  for(let u=1;u<=n;u++){
   let dz=row[u].z-row[u-1].z
   row[u].x=row[u-1].x+Math.sqrt((x/n)**2-dz*dz)
  }
  const off=mid-(row[n].x+row[0].x)*.5
  for(let u=0;u<=n;u++){
   const p=row[u],b=drop[j-1]?.[u]
   p.x+=off
   if(b)p.y=b.y-Math.sqrt(step*step-(p.z-b.z)**2-(p.x-b.x)**2)
  }
 }
 const cloth=w.chunk('park','蓝晒 · '+printNames[motif]+' '+(i+1),g=>{
  const t=rand(.909,1),C=tint(0xfffdf8,t)
  g.grid(n,m,(u,v,k,j)=>drop[j][k],C,S.indigo)
  for(let k=0;k<g.u.length;k+=2){
   g.u[k]=.25*(motif+.007+g.u[k]*.986)
   g.u[k+1]=.996-.992*g.u[k+1]
  }
 },{dist:383,dynamic:true})
 cloth.position.copy(p);cloth.rotation.order='YXZ';cloth.rotation.y=-a
 const uv=cloth.geometry.attributes.position,bases=uv.array.slice()
 const centres=drop.map(r=>r[floor(n/2)])
 const phase=p.x*.16-.49*p.z
 function flutter(t){
  // Slower coherent gusts move the whole yard. The long waves reach
  // adjacent strips with a delay. Unloaded meshes keep their rest folds.
  const gust=sin(1.357*t+phase)+.41*sin(2.43*t+.66*phase)
  cloth.rotation.x=-.041-.061*gust-.021*sin(seed+t*2.548)
  if(!w.viewer||w.viewer.distanceToSquared(p)>94*94)return
  const dz=[0],dx=[0]
  for(let j=1;j<=m;j++){
   const v=j/m,q=phase+seed*.341+t*2.258-v*6.147
   dz.push(v*v*(.163*sin(q)+.051*cos(q*1.47+seed)))
   dx.push(.038*v*sin(q-.44*seed))
  }
  const xyz=uv.array,span=(n+1)*3
  for(let j=1;j<=m;j++)for(let b=j*span;b<(j+1)*span;b+=3){
   xyz[b]=bases[b]+dx[j];xyz[b+2]=bases[b+2]+dz[j]
   const Z=xyz[b+2]-xyz[b+2-span],X=xyz[b]-xyz[b-span]
   xyz[b+1]=xyz[b+1-span]-Math.sqrt(max(1e-7,step*step-Z*Z-X*X))
  }
  cloth.geometry.computeVertexNormals()
  uv.needsUpdate=true
 }
 w.ticks.push(flutter)
 w.indigo.sheets.push({p,a,h,x,motif,i,step,cloth,n,m,flutter})
 const centre=centres[m]
 w.indigo.low=min(w.indigo.low,p.y+centre.y)
 w.block(0,p.x,p.z+.337,.483*x,.785)
}
function dryingRacks(w,g){
 const rand=rng(6328794)
 const A=.089,X=822.5
 // Intermittent omissions in a working yard leave one return bay clear.
 for(let [row,run,height] of [[0,82.491,6.46],[1,88.06,5.97],[2,93.76,5.47]]){
  const {map,box}=shopFrame(g,V(X,0,run),A)
  const segments=row===2?[[-10.78,-2.74],[2.3,9.943]]:[[-11.89,-2.74],[2.3,12.19]]
  for(let [part,[lo,hi]] of segments.entries()){
   const span=hi-lo,mid=lo+span*.5,H=height+.229*sin(1.52*part+row)
   g.rod(map(lo-.527,H,0),map(hi+.527,H,0),.113,wood,4,12,.082)
   for(let s of [-1,1]){
    let u=s<0?lo:hi
    const P=map(u,0,0)
    g.cyl(P.x,.304,P.z,.318,.488,0x756f65,20,9,.28)
    g.cyl(P.x,.617,P.z,.179,.237,metal,6,10)
    g.cyl(P.x,H*.5+.173,P.z,.145,H+.21,bamboo,4,12,.104)
    g.cyl(P.x,H+.277,P.z,.169,.147,metal,6,12,.087)
    for(let t=.841;t<H-.441;t+=.538)g.cyl(P.x,t,P.z,.183-.041*t/H,.041,umber,4,10)
    g.rod(map(u,H-1.256,-.045),map(u-s*1.261,H-.077,-.045),.054,wood,4,8,.093)
    for(let [level,radius,col,k] of [[.796,.181,0xffda97,5],[.865,.19,metal,6],[3.32,.174,0xffe3b1,5],[3.427,.197,metal,6]]){
     g.cyl(P.x,level,P.z,radius,k===5?.105:.072,col,k,12)
    }
    w.indigo.lamps.push([P.x,P.z])
    for(let k=-2;k<=2;k++)g.ring(P.x,H-.182+k*.044,P.z,.144,.023,hemp,28,9,1,5)
    for(let k of [-1,1])g.rod(map(u+k*.387,H,0),map(u+k*.532,H,0),.133,copper,6,10)
    w.block(0,P.x,P.z,.318)
   }
   const count=row===2?5:6,pitch=(span-.91)/count
   for(let j=0;j<count;j++){
    const u=lo+.455+pitch*(j+.5)
    if(j===row+1&&part===1||j===3&&!part&&row===1)continue
    let x=min(1.277,pitch*rand(.771,.865)),h=clamp(x*rand(4.02,4.64),H-1.875,H-.935)
    let id=w.indigo.sheets.length,mask=[1,0,3,1,2,1,0,3,2,0,1,2,3][(id+row*4)%13]
    let p=map(u,H-.123,.047)
    oneBolt(w,p,A,h,x,mask,id,rand)
    for(let s of [-1,1]){
     const f=u+s*x*.379
     box(f,H-.047,.074,.076,.403,.083,raw,4)
     box(f,H-.038,-.075,.076,.351,.071,wood,4)
     g.rod(map(f-.058,H+.023,.098),map(f+.058,H+.023,.098),.022,metal,6,8)
    }
   }
   // Slotted collection drain runs beneath this bay.
   box(mid,.103,.119,span+.513,.087,.535,0x837968,20)
   box(mid,.151,.135,span,.023,.241,ink,6)
   for(let j=0;j<span;j+=.12)box(lo+j,.163,.135,.055,.018,.244,metal,6)
   for(let f of [-1,1])box(mid,.169,.134+f*.114,span,.017,.023,bronze,6)
   w.indigo.racks++
  }
  if(row===0){
   g.rod(map(-2.74,height-.145,0),map(2.3,height+.087,0),.106,umber,4,12)
   for(let u of [-1.628,1.228])g.rod(map(u,height-.18,0),map(u,3.959,0),.022,ink,6,6)
   box(-.2,3.657,0,3.436,.893,.131,umber,4)
   for(let s of [-1,1]){
    let p=map(-.2,3.657,s*.069)
    g.sign('~1  春  水  染  坊|INDIGO   YARD',p.x,p.y,p.z,3.283,.776,A+(s<0?pi:0),'#ece2c6','#183148')
   }
  }
 }
}
// Three stoneware crocks and the two workbenches have different jobs.
// The display side is accessible even when the drying racks are occupied.
function workshop(w,g){
 const ox=813,oz=100.824
 const rand=rng(71204)
 const p=(u,y,v)=>V(ox+u,y,oz+v)
 const rect=(u,y,v,d,h,t,c,k=0,a=0)=>g.box(ox+u,y,oz+v,d,h,t,c,k,a)
 const leg=(u,v,r=.12)=>w.block(0,u+ox,v+oz,r)
 const profile=(u,v,h=0)=>{
  const x=u*2-1,z=v*2-1
  return p(x*5.74,4.22+.496*x-.346*sin(pi*v)+.468*x*x+.142*z*z+h,z*4.017+.45*x)
 }
 // A screen of reused barrel staves carries a copper gutter. Its downpipe
 // leads to a water butt. A closed pipe takes spent dye back into the building.
 for(let a of [-4.737,4.737])for(let d of [-3.11,3.11]){
  let base=p(a,0,d)
  let u=(a/5.74+1)*.5,v=((d-.45*a/5.74)/4.017+1)*.5
  g.rod(base,profile(u,v,-.152),.139,wood,4,11,.105)
  for(let b of [-1,1])g.rod(P(base,0,2.581,0),profile(u,v+b*.089,-.184),.072,umber,4,7,.113)
  g.cyl(base.x,.281,base.z,.247,.398,0x9c9280,20,10,.226)
  g.cyl(base.x,.593,base.z,.167,.255,metal,6,10)
  leg(a,d,.19)
 }
 for(let i=0;i<14;i++){
  const A=(i+.037)/14,B=(i+.968)/14
  for(let j=0;j<4;j++){
   const pv=i>1&&i<12&&j!==2
   const H=(u,v,h=0)=>profile(A+(B-A)*u,(j+.013+.974*v)/4,h)
   g.grid(5,5,(u,v)=>H(u,v),pv?0x35566a:0xb17f47,pv?7:4)
   if(pv)for(let f of [.25,.5,.75])g.tube(samples(5,t=>H(t,f,.011)),.013,0xb6c3c6,6,5)
  }
  g.tube(samples(12,v=>profile(A,v,-.069)),.088,umber,4,6)
 }
 for(let j=0;j<=4;j++){
  g.tube(samples(18,u=>profile(u,j/4,-.164)),.117,wood,4,8)
  if(j===2)g.tube(samples(19,u=>profile(u,.5,-.256)),.044,0xffd29c,5,9)
 }
 for(let u of [0,1])g.tube(samples(14,v=>profile(u,v,-.044)),.121,copper,6,9)
 for(let i=-13;i<=13;i++){
  const a=i*.213
  rect(-4.737,1.933,a,.119,3.624,.145,i%3?umber:wood,4,-.222)
  if(i%3===0)for(let y of [.643,2.68])rect(-4.665,y,a,.041,.036,.039,bronze,6)
 }
 for(let y of [.643,2.68])rect(-4.87,y,0,.136,.183,6.197,wood,4)
 w.block(0,ox-4.75,oz,.132,3.101)
 const vatX=ox-3.32
 for(let i=-1;i<=1;i++){
  const z=oz+1.92*i
  const c=i===1?0x426565:i?0x624931:0x482e27
  const curve=[[.422,.115],[.48,.161],[.489,.237],[.594,.324],[.674,.585],[.654,.772],[.511,.971],[.52,1.031],[.556,1.044],[.54,1.087],[.481,1.1],[.463,1.047],[.553,.761]]
  for(let k=1;k<curve.length;k++){
   const [a,y]=curve[k-1],[b,h]=curve[k]
   g.grid(36,1,(u,v)=>V(vatX+cos(tau*u)*(v?b:a),v?h:y,z+sin(tau*u)*(v?b:a)),k===9?0x955c38:c,6,true)
  }
  g.ring(vatX,.415,z,.623,.024,bronze,6,28)
  g.cyl(vatX,.873,z,.544,.034,i===0?water:i>0?0x376567:0x172433,6,26)
  if(i<=0){
   const base=V(vatX,.826,z)
   g.rod(P(base,-.192,.037,.119),P(base,.563,1.361,-.491),.033,wood,4,9,.027)
   for(let j=1;j<=3;j++)g.ring(vatX+.023,.894,z,.091*j,.009,i?0x354e57:0x314754,6,27,.61)
   if(!i)g.grid(21,30,(u,v)=>{
    const a=u*2-1
    return P(base,.202*a+.11+.084*v+.044*sin(tau*v),.051+1.235*sin(pi*.69*v)+.031*cos(11*a)*v,.092-.212*v+.089*sin(19*u+5*v))
   },0x263f52,28)
  }else{
   g.cyl(vatX,1.126,z,.592,.072,wood,4,16)
   g.box(vatX,1.238,z,.518,.187,.118,umber,4)
  }
  leg(-3.32,1.92*i,.715)
 }
 for(let u of [0,1]){
  const x=u?2.646:.222,z=u?2.559:-2.46,D=u?3.134:4.958
  for(let i of [-1,1])for(let j of [-1,1]){
   const X=x+i*(D/2-.172),Z=z+j*.487
   rect(X,.517,Z,.111,.869,.141,umber,4)
   if(j===1)rect(X,.415,z,.124,.113,1.146,wood,4)
  }
  for(let a of [-1,1]){
   rect(x,.811,z+a*.463,D-.223,.122,.114,umber,4)
   rect(x,.943,z+a*.334,D,.129,.664,wood,4)
  }
  rect(x,.309,z,D-.128,.119,.932,wood,4)
  w.block(0,x+ox,z+oz,D*.5,.694)
  for(let k=0;k<8;k++){
   let X=x-D*.5+.216+.286*k,colour=[indigo,0x567587,enamel,hemp][k%4]
   const base=p(X,.478,z)
   g.rod(P(base,0,0,-.457),P(base,0,0,.457),.117,colour,28,14)
   for(let s of [-1,1]){
    g.rod(P(base,0,0,s*.46),P(base,0,0,s*.472),.061,raw,4,12)
    g.rod(P(base,0,0,s*.461),P(base,0,0,s*.477),.032,ink,6,10)
    for(let j=0;j<3;j++)g.rod(P(base,0,0,s*(.26+j*.031)),P(base,0,0,s*(.272+j*.031)),.12,j?indigo:enamel,28,14)
   }
  }
  if(!u){
   rect(x,1.035,z,3.211,.045,1.113,hemp,28)
   textileReader(w,g,p(x,0,z))
   for(let i of [-1,1])for(let j of [-1,1]){
    let b=p(x+i*1.93,1.143,z+j*.231)
    g.cyl(b.x,b.y,b.z,.147,.274,ceramic,6,16,.171)
    g.cyl(b.x,b.y+.139,b.z,.15,.008,i===j?indigo:enamel,28,16)
    if(j===1)for(let r=0;r<4;r++){
     let tip=P(b,rand(-.234,.235),rand(.439,.735),rand(-.06,.19))
     g.rod(b,tip,.016,bamboo,4,7)
     g.rod(tip,P(tip,0,.125,.011),.032,r%2?enamel:indigo,28,7,.004)
    }
   }
  }else{
   for(let j=-1;j<=1;j++)for(let k=0;k<4+2*j;k++){
    let base=p(x+.924*j+rand(-.038,.037),1.01+.069*k,z+rand(-.06,.06))
    g.box(base.x,base.y+.034,base.z,.804,.063,.592,k%2?indigo:enamel,28)
    g.quad(P(base,-.397,.068,.292),P(base,.397,.068,.292),P(base,.397,.068,-.292),P(base,-.397,.068,-.292),0xf7f1e4,34,.25*(j+1.017),.388,.25*(j+1.981),.586)
   }
  }
 }
 const barrel=p(-4.979,.916,4.592)
 g.cyl(barrel.x,barrel.y,barrel.z,.78,1.609,0x527c72,6,24,.715)
 for(let y of [.271,.659,1.452])g.ring(barrel.x,y,barrel.z,.763,.046,ink,6,24)
 g.cyl(barrel.x,1.761,barrel.z,.783,.117,wood,4,20,.734)
 g.tube([profile(0,.5,-.061),p(-5.74,3.204,3.338),P(barrel,0,1.888,0),barrel],.091,copper,6,10)
 g.tube([P(barrel,.21,-.515,0),P(barrel,.959,-.515,0),P(barrel,.989,-.661,0)],.047,bronze,6,10)
 w.block(0,barrel.x,barrel.z,.789)
 for(let [x,z] of [[-2,0],[2.19,-1.42],[3.743,2.105]]){
  const top=profile((x/5.74+1)*.5,((z-.45*x/5.74)/4.017+1)*.5,-.1)
  const base=p(x,2.877,z)
  w.indigo.lamps.push([base.x,base.z])
  g.rod(top,base,.018,ink,6,7)
  g.cyl(base.x,base.y,base.z,.411,.346,indigo,6,24,.101)
  g.cyl(base.x,base.y-.171,base.z,.371,.028,0xffdeb2,5,24)
 }
}
function court(w,g){
 const outline=[[804.15,75.15],[815,73.07],[829.177,75.247],[840.42,78.51],[840.69,91.94],[838.289,99.394],[825.03,104.323],[812.31,108.593],[804.07,107.82]]
 polygon(g,outline,.115,0xb5aaa0,24)
 const rim=outline.concat([outline[0]]).map(([x,z])=>V(x,.119,z))
 g.strip(rim,.314,0xd6ba8b,22)
 for(let x of [820.64,823.88]){
  g.box(x,.097,89.071,.26,.065,25.461,0xe0cfab,22,.024)
  for(let i=0;i<25;i++)g.box(x,.138,77.902+.93*i,.077,.032,.047,bronze,6)
 }
 for(let z of [85.111,90.822]){
  for(let s of [-1,1]){
   const x=822.5+s*8.96
   g.box(x,.096,z+.802*s,10.033,.06,.184,0xd6ba8b,22,.089)
  }
 }
 // A belt of planting filters the view from the old footpath. Keep the
 // longitudinal passage, both transverse alleys and the work tables open.
 const rand=rng(54146)
 for(let [x,z,r,h,tree] of [[808.376,78.607,1.606,.48,1],[815.354,77.135,1.282,.272,0],[833.473,79.74,1.238,.508,0],[838.027,82.94,1.453,.572,3],[837.731,95.26,1.441,.579,0],[822.039,101.891,1.295,.511,2],[806.459,91.619,1.146,.384,0]]){
  g.cyl(x,h*.5+.024,z,r,h+.078,0x856148,19,20,r-.081)
  g.ring(x,h+.033,z,r-.107,.094,0xd2bc91,13,23)
  g.cyl(x,h+.084,z,r-.152,.061,0x594435,2,20)
  w.block(0,x,z,r)
  if(tree)w.instance('park','tree'+tree,x,h+.087,z,1+rand(-.21,.327),x,{dist:421})
  w.instance('park','shrub',x,h+.101,z,r*.981,z,{dist:219,show:true})
  for(let i=0;i<8;i++){
   let p=polar(V(x,h+.117,z),r*.619,i*tau/8)
   w.instance('park',i%3?'草坡 · 细叶草':'草坡 · 堤岸白花',p.x,p.y,p.z,rand(.81,1.771),i+z,{dist:128,show:true})
  }
 }
 for(let [x,z,d] of [[825.98,99.967,2.473],[838.151,88.76,2.682]]){
  const q=x<830
  const {box,map}=shopFrame(g,V(x,.123,z),q?-.26:pi*.5)
  for(let i=0;i<6;i++)box(0,.429,.091*i-.227,d,.062,.084,wood,4)
  for(let s of [-1,1]){
   box(s*.382*d,.222,0,.095,.42,.421,metal,6)
   box(s*.382*d,.429,-.211,.062,.611,.052,metal,6)
  }
  for(let j=0;j<2;j++)box(0,.591+.131*j,-.251,d,.114,.064,wood,4)
  w.block(0,x,z,q?.48*d:.351,q?.516:.48*d)
 }
}
export function indigoYard(w){
 w.indigo={sheets:[],lamps:[],racks:0,low:99}
 w.chunk('park','春水染坊 · 竹架晒场',g=>{court(w,g);dryingRacks(w,g)},{dist:456})
 w.chunk('park','春水染坊 · 花版与染缸',g=>workshop(w,g),{dist:310})
 ;(w.visits??=[]).push(({run,idle})=>{
  run([[821.44,75.13],[821.39,82.28],[821.41,91.54],[821.811,98.25],[819.15,100.48],[817.32,100.64]],0,3,.812,{h:.128,name:'竹架晒场'})
  run([[806.819,85.59],[811.215,84.37],[820.377,85.127],[834.25,86.22]],0,3,1.116,{h:.121,name:'春水染坊'})
  for(let [x,z,a,m] of [[811.048,100.989,-1.324,'serve'],[815.192,99.583,-2.8,'shop'],[814.36,102.24,.24,'serve'],[815.364,97.175,-.292,'shop'],
    [826.771,90.412,-2.957,'shop'],[829.324,91.479,-1.617,'talk'],[828.12,91.931,1.853,'talk'],[815.126,90.832,.711,'idle'],[835.449,96.79,-1.737,'idle']]){
   idle(x,z,0,a,m,{h:.116})
  }
 })
 w.stats.indigo={racks:w.indigo.racks,prints:w.indigo.sheets.length}
}
