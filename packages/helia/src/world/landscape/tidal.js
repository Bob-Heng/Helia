import {meadowEdges} from './verge.js'
// Survey points are shared with the hides, the placement engine and the lens.
// The two principal eyelines look across open water, never through a reed wall.
import {V,P,polar,lerp,mix,rng,samples,sin,cos,pi,tau,tint,min,max,abs,hypot,round,floor,clamp} from '../../core/geo.js'
import {offPath} from '../streets/boulevards.js'
import {islandAt} from '../layout/delta.js'
import {within,lineHit} from '../../core/polygon.js'

export const scopes=[
 {name:'苇窗',x:821.963,z:219.461,y:0,dy:1.513,look:[796.773,.664,213.851],angle:.731},
 {name:'鸥亭',x:919.771,z:374.193,y:6,dy:1.578,look:[958.481,.742,316.778],angle:.841}
]
export const sight=(x,z,r=0)=>scopes.some(q=>lineHit(x,z,[q.x,q.z],[q.look[0],q.look[2]],r+3.446))
export const reservation=(x,z,r=0)=>abs(x-826.587)<6.304+r&&abs(z-219.36)<9.877+r||
 abs(x-834.18)<5.875+r&&abs(z-219.485)<3.084+r||abs(x-910)<11.977+r&&abs(z-376)<7.782+r||
 abs(x-910)<2.754+r&&abs(z-361)<9.309+r||sight(x,z,r)
function meadowKits(w){
 // Distinct leaf silhouette at each salinity band. A stem may have a nodding
 // inflorescence, or a flat iris fan turned to show one silver edge.
 const r=rng(118130)
 for(let [k,[key,bc,tip,H,W]] of [
  ['茳芏',0x667f35,0xacad45,.761,.047],['芒草',0x98923f,0xeddaa1,1.481,.063],
  ['花菖蒲',0x366a42,0xa088c3,.829,.088],['盐地碱蓬',0x984736,0xb6713c,.568,.068],
  ['灯心草',0x557339,0xb3a05f,1.219,.045],['白茅',0x899739,0xf7efc7,.817,.046],
  ['滨藜',0x617e6b,0x90a378,.463,.136]
 ].entries())w.template('潮滩 · '+key,g=>{
  for(let j=0;j<26;j++){
   let p=polar(V(),Math.sqrt(r())*1.526,r(0,tau)),a=r(0,tau),h=H*r(.53,1.17)
   for(let i=0;i<4;i++){
    let b=a+i*1.87,d=r(.47,1),col=tint(bc,r(.731,1.331)),s=r(-.064,.154)
    const frond=(u,v)=>{
     let lean=.49*v*v*(1.21-d)+.357*(1-d)*v
     let n=polar(p,lean,b,h*v*(d+.085*sin(pi*v))-.264*max(v-.721,0))
     return polar(P(n,s*v*v,0,.098*v*v),W*(u-.5)*(1.21-.837*v**3),b+.427*v+pi/2)
    }
    let f=frond(.5,1)
    g.grid(1,3,frond,(u,v)=>tint(col,.734+.216*v+.107*u),9)
    g.tri(frond(0,1),frond(1,1),polar(f,.077,b,.07),col,9)
   }
   const q=polar(p,.126,a,h+.081)
   if(k===3||k===6){
    for(let l=0;l<4;l++){
     const b=a+l*2.31,o=lerp(p,q,.346+.157*l)
     let upper=polar(o,.189,b,.097)
     g.tri(polar(o,.068,b+1.57),polar(o,.068,b-1.57),upper,l%2?tip:bc,9)
    }
   }else if(k===2&&j%3===0){
    g.rod(p,q,.013,bc,9,4)
    for(let i=0;i<3;i++){
     let b=i*tau/3+a,h=polar(q,.083,b,.043),l=polar(q,.033,b+1.571,.018),u=polar(q,.033,b-1.571,.018)
     g.tri(q,l,h,tip,16);g.tri(q,h,u,0x755799,16)
     g.tri(l,u,polar(q,.032,b,.113),0xe8defb,16)
    }
   }else if((k===1||k===5)&&j%2===0){
    const top=polar(q,.193,a,h*.248)
    g.rod(p,q,.013,bc,9,4,.009)
    for(let t of [0,1.57]){
     const mid=P(lerp(q,top,.536),0,.051,0),l=polar(mid,.046,a+t+.74),u=polar(mid,.038,a+t+pi+.74)
     g.tri(l,q,u,tint(tip,.886),16);g.tri(l,u,top,tip,16)
    }
   }
  }
 })
 // Backlit seed heads are visible above water; use built geometry at the shore.
 w.template('潮滩 · 香蒲',g=>{
  for(let i=0;i<17;i++){
   const p=polar(V(),Math.sqrt(r())*1.137,r(0,tau)),a=r(0,tau),h=r(1.175,2.119)
   const end=polar(p,r(.065,.263),a,h)
   g.rod(p,end,.021,0x636e32,9,5,.012)
   g.rod(lerp(p,end,.835),lerp(p,end,.981),.043,tint(0x6c301d,r(.921,1.433)),4,8,.039)
   for(let j=0;j<4;j++){
    let b=a+j*1.542,c=tint(0x647d31,r(.873,1.359)),d=r(.37,.94)
    g.grid(1,4,(u,v)=>polar(polar(p,.584*v*v,b,v*h*d+.112*sin(v*pi)),(u-.5)*.078*(1-.866*v**3),b+1.571),c,9)
   }
  }
 })
}
// Runners of silvergrass track the old channels. Short ground cover fills the
// gaps toward the trail. The high benches carry willow and bald cypress.
const species=['茳芏','芒草','花菖蒲','盐地碱蓬','灯心草','白茅','滨藜','香蒲']
const bankSeed=[0x688440,0x97944c,0x4b753f,0xaa6440,0x698148,0x8b9949,0x698967,0x788642]
function field(x,z,i=0){
 return sin(.121*x+sin(.196*z)+i*3.546)+.763*cos(.257*z-.076*x+i*.849)+.312*sin(x*.39-z*.242)
}
function band(k,f,j){
 if(k===0||k===5||k===3)return f<-.74?2:f<.044?4:f<.821?0:j%3?7:1
 if(k===2||k===8)return f<-.61?3:f<.536?6:f<1.24?5:1
 return f<-.327?6:f<.632?0:f<1.536?1:5
}
function gradient(a,b,t){return (mix(a>>16,b>>16,t)<<16)|(mix((a>>8)&255,(b>>8)&255,t)<<8)|mix(a&255,b&255,t)}
function grass(w,p,t,m,a,dist=337){
 w.instance('park','潮滩 · '+species[t],p.x,p.y,p.z,m,a,{dist,show:true})
}
function banks(w,pool,k,open,r){
 const L=pool.length,o=V(pool.reduce((s,p)=>s+p[0],0)/L,0,pool.reduce((s,p)=>s+p[1],0)/L)
 let density=0
 // Every section uses the water's own polygon, ensuring a continuous mudline.
 const at=(t,d,y)=>{
  const f=(t-floor(t))*L,i=floor(f),a=pool[i%L],b=pool[(i+1)%L],p=V(mix(a[0],b[0],f-i),0,mix(a[1],b[1],f-i))
  return p.addScaledVector(p.clone().sub(o).normalize(),d).setY(y)
 }
 w.chunk('park','潮池 '+(k+1)+' · 滩脊',g=>{
  const ribs=[]
  for(let i=0;i<L*3;i++){
   const u=i/(L*3),p=at(u,0,.088),f=field(p.x,p.z,k),F=field(p.z,p.x,k)
   let W=clamp(6.31+3.678*f+2.441*F,1.424,15.2)
   let t=band(k,f,i),mud=max(.489,1.271+.578*F)
   // Locate the first obstruction instead of cutting paths through the planted bands.
   for(let d=.36;d<W;d+=1.27){
    const z=at(u,d,0)
    if(!open(z.x,z.z,.583,true)){W=d;break}
   }
   const amount=clamp((W-.77)*.367)
   let C=gradient(bankSeed[t],0x87a149,.332)
   const pos=(v,h)=>at(u,v,h)
   const low=at(u,-mud,.064)
   const rows=[[low,0x867553],[pos(-.34,.079),0x77654b],[p,0x7a784a],
    [pos(W*.217,.086+.082*amount),tint(C,.823)],[pos(W*.497,.072+.121*amount),C],
    [pos(W*.716,.051+.073*amount),gradient(C,0x889e47,.338)],[pos(W,-.041),0x97a35b]]
   ribs.push(rows)
   if(i%2&&mud>1.1&&r()<.422){
    let q=at(u,-.437,.094)
    if(!sight(q.x,q.z,.861)&&!reservation(q.x,q.z))g.ball(q.x,q.y,q.z,r(.194,.52),r(.095,.209),r(.152,.485),tint(0x867a5e,r(.668,1.231)),13,7,4)
   }
   // Clumps are set on the higher shore, with shallow open cuts for waders.
   const count=round(W*r(.131,.418))
   for(let j=0;j<count;j++){
    let h=r(.08,.963),d=W*h,site=at(u+r(-.0025,.0025),d,.073+.066*sin(h*pi))
    if(!open(site.x,site.z,.884)||r()<.088)continue
    const sp=j%4===0&&d>4?(F>.491?1:5):j===0&&d<2?7:t
    grass(w,site,sp,r(.628,1.363),r(0,tau),389)
    density++
   }
  }
  g.grid(6,ribs.length,(u,v,i,j)=>ribs[j%ribs.length][6-i][0],(u,v,i,j)=>ribs[j%ribs.length][6-i][1],2)
 },{dist:634})
 return density
}
function saltings(w,open,r){
 // Low ridges revive fingers of the estuary between isolated ponds. The
 // transverse rows change height across the wet-to-dry habitat gradient.
 const ridges=[
  [709,276,751,301,5.62],[728,297,722,339,6.91],[753,347,790,389,6.618],[787,398,830,411,6.275],
  [883,406,951,395,8.1],[917,354,999,345,4.482],[1009,374,1042,326,5.271],[772,263,815,264,4.432],
  [865,288,836,265,4.27],[836,189,810,169,5.261],[796,161,736,184,6.172],[737,160,725,199,4.134],
  [858,198,864,147,4.262],[881,126,917,161,4.323],[964,250,995,263,3.731],[1045,178,1048,242,7.87],
  [717,315,662,334,4.117],[623,306,619,363,5.452],[595,439,615,381,4.382],[633,268,699,251,4.013],
  [557,179,670,184,5.75],[784,465,831,479,4.327],[819,516,764,491,4.421],[921,493,867,514,3.47],
  [865,298,909,302,4.31],[920,332,913,272,5.717],[792,289,852,317,5.614],[819,185,736,193,3.61]
 ]
 let n=0,trees=0,groves=[]
 for(let [k,[x,z,X,Z,b]] of ridges.entries()){
  const L=hypot(X-x,Z-z),N=round(L/1.88),c=(X-x)/L,s=(Z-z)/L
  for(let i=0;i<N;i++){
   let u=i/N,W=b*(.501+.38*sin(pi*u)+.206*sin(u*tau*3+k)),D=sin(u*6.41+k*.57)*b*.712
   for(let j=-2;j<=2;j++){
    const a=r(-.674,.674),l=W*j*.397+D+r(-.494,.494)
    const p=V(x+(L*u+a)*c-s*l,.043,z+(L*u+a)*s+c*l)
    const m=field(p.x,p.z,29*k)
    if(!open(p.x,p.z,1.419)||m< -1.014)continue
    const salt=k<7||k>=21&&k<24
    const sp=salt?(m<.047?3:m<.719?6:5):m<.183?4:m<.813?1:5
    if(j===0&&m>.363&&r()<.367&&!groves.some(o=>o.distanceToSquared(p)<21.3)&&open(p.x,p.z,3.163)){
     const key=[2,0,3,2,1,3][(i+3*k)%6]
     w.instance('park','tree'+key,p.x,p.y-.033,p.z,r(.61,1.232),r(0,tau),{dist:437,show:true})
     w.block(0,p.x,p.z,.237)
     groves.push(p);trees++
    }else if(r()<.122){
     w.instance('park','shrub',p.x,p.y-.04,p.z,r(1.496,2.848),r(0,tau),{dist:237,show:true})
    }else{
     grass(w,p,sp,r(.864,1.721),r(0,tau),363);n++
    }
   }
  }
 }
 return {stands:n,trees}
}
// Low windrows on the old coast. Individual ridges are warped in plan;
// their wet toes retain saltbush, and the crowns have silver seed heads.
function duneGarden(w,open){
 const rand=rng(257754)
 let count=0,tufts=0,rock=0,groves=0
 const anchors=[
  [821,406,.216,54],[785,382,.356,59],[777,361,1.03,31],
  [898,394,-.19,53],[934,375,-.32,86],[990,349,-.45,42],
  [1023,306,-.61,72],[1066,260,-1.377,49],[1056,207,-2.149,85],
  [998,151,.327,66],[946,136,-.782,65],[911,124,.117,89],
  [895,144,.423,69],[857,123,-.194,63],[794,158,-.244,69],
  [744,176,-.25,52],[727,181,1.21,42],[689,176,-.142,79],
  [844,179,-1.448,33],[854,221,-1.21,54],[818,264,.535,63],
  [891,283,.181,79],[945,268,-.26,63],[998,281,.723,70],
  [908,308,1.326,46],[892,330,1.587,48],[866,345,1.57,47],
  [841,331,1.807,49],[830,293,.316,44],[792,291,.073,64],
  [748,264,-1.23,30],[723,278,.312,51],[724,317,1.25,37],
  [665,264,-.191,64],[678,332,-.078,39],[587,346,-1,61],
  [599,224,-.197,31],[554,198,.155,52],[614,275,-.325,42],
  [806,465,.195,70],[897,496,-.26,42],[776,490,.127,39]
 ]
 for(const [k,[x,z,ang,L]] of anchors.entries()){
  let c=cos(ang),s=sin(ang)
  const foot=(u,v,h=0)=>V(x+u*c-v*s,h,z+v*c+u*s)
  // Ridges can taper away completely near a door or on a crossing.
  let rows=[],paint=[],live=0
  const N=round(L*.596)
  const hue=k<11?0x989752:k%3?0x849642:0x739342
  for(let i=0;i<=N;i++){
   const u=(i/N-.5)*L,axis=2.761*sin(u*.141+k)+1.24*sin(u*.221+k*3)
   const row=[],tones=[]
   let b=3.782+.719*sin(k*.953)+1.269*sin(u*.211-k)
   for(let j=0;j<=8;j++){
    let d=(j-4)*.25
    let p=foot(u,axis+b*d)
    let H=sin(i*pi/N)**.51*(1-d*d)**.834
    let use=H>.081&&open(p.x,p.z,1.61)
    p.y=use?-.009+(.167+.086*sin(u*.216-k))*H:-.118-.031*abs(sin(1.341*k))
    if(use)live++
    row.push(p)
    let f=field(p.x,p.z,k+3)
    tones.push(tint(gradient(0x72824a,hue,H),1+.079*f+.052*sin(d+k)))
    if(!use||rand()<.46)continue
    let m=rand(.63,1.29)*(.854+H*.293),t=rand(0,tau)
    if(k%4===0&&rand()<.068){
     w.instance('park','shrub',p.x,p.y-.142,p.z,rand(1.87,3.11),t,{dist:412,show:true})
     groves++
    }else if(k%6===2&&rand()<.077){
     const s=rand(.556,1.178)
     w.instance('park','芦湾 · 风化礁',p.x,p.y-.071,p.z,s,t,{dist:248,show:true});rock++
    }else{
     const a=(k<8||k>38)&&f<.381?(f>-.697?6:3):H<.634?4:f<=-.143?1:k%3?5:2
     grass(w,p,a,m,t,407);tufts++
    }
   }
   rows.push(row);paint.push(tones)
  }
  if(live>10){
   w.chunk('park','芦湾 · 风积植被',g=>{
    g.grid(8,N,(u,v,i,j)=>rows[j][i],(u,v,i,j)=>paint[j][i],2)
   },{dist:583})
   count++
  }
 }
 return {count,tufts,rock,groves}
}
export function tidalMeadows(w){
 w.template('芦湾 · 风化礁',g=>{
  for(let [x,z,m,ang] of [[0,0,.841,0],[-.56,.39,.592,.473],[.325,.473,.291,2]]){
   g.grid(10,6,(u,v)=>{
    let a=tau*u+ang,b=v*pi*.53
    let R=m*cos(b)*(.87+.154*cos(3*a)+.096*cos(4*a-.4*b))
    return V(x+R*cos(a),m*(.616*sin(b)-.036+.127*cos(2*a)*cos(b)),z+R*.734*sin(a))
   },(u,v)=>tint(0x978973,.766+.37*v+.079*cos(tau*u+ang)),13,true)
  }
 })
 meadowKits(w)
 const avoid=w.obstacles.filter(o=>o.y===0&&o.x>510&&o.z>89)
 const excluded=avoid.filter(o=>!o.poly||!w.pools.includes(o.poly))
 const open=(x,z,pad=0,soil=false)=>{
  if(reservation(x,z,pad)||!offPath(w,x,z,pad+.19))return false
  const island=islandAt(x,z)
  if(!island||island.id<2||island.id===2&&z<127)return false
  if((soil?excluded:avoid).some(o=>within(o,x,z,pad)))return false
  if(x<706&&w.paths.some(o=>o.nursery&&abs(x-o.nursery[0])<o.nursery[2]/2+pad&&abs(z-o.nursery[1])<o.nursery[3]/2+pad))return false
  if(!soil)for(let [i,a] of island.pts.entries())if(lineHit(x,z,a,island.pts[(i+1)%island.pts.length],pad+1.861))return false
  return true
 }
 const r=rng(43249)
 for(let [key,t] of w.protos)if(key.startsWith('芦荡')||key==='睡莲'){
  t.locs=t.locs.filter(p=>!reservation(p.x,p.z,1.37)&&offPath(w,p.x,p.z,.733))
 }
 const edges=w.pools.map((p,i)=>banks(w,p,i,open,r))
 w.stats.estuary={edges,...saltings(w,open,r),verge:meadowEdges(w,open),dunes:duneGarden(w,open)}
}
