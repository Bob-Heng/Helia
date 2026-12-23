// Equipment layouts on the inherited flat roofs and the more recent planted decks.
// Metres from the finished membrane. The clock tower breaks through no. 6.
import {V,P,lerp,polar,samples,tint,pi,tau,sin,cos,min,max,abs,mix,hypot,floor} from '../../core/geo.js'
const bronze=0x93764d,al=0xb4b2a6,lead=0x565954,slate=0x434540,edge=0x756b5c,
 chalk=0xdbd0b7,copper=0x966239,pale=0xe7d4ad,ash=0xb8a587,iron=0x35403f,green=0x3a7263
export function roofKits(w){
 w.template('机电 · 水箱',g=>{
  // Riveted drum, insulated lid, service ladder and gauge.
  for(let x of [-.82,.82])for(let z of [-.82,.82]){
   g.box(x,.232,z,.276,.438,.276,al,20)
   g.rod(V(x,.31,z),V(0,1,z),.063,lead,6,5)
   g.box(x,.47,0,.192,.179,2.39,slate,6)
  }
  g.cyl(0,1.843,0,1.387,2.681,0x687f77,6,30)
  for(let i=0;i<6;i++)g.ring(0,.607+i*.503,0,1.393,.047,i%2?al:lead,6,24,1,5)
  g.cyl(0,3.29,0,1.445,.234,0xa4ab9e,6,30,1.162)
  g.cyl(0,3.44,0,.53,.078,lead,6,20)
  g.cyl(0,3.52,0,.474,.092,green,6,20)
  for(let i=0;i<5;i++){
   const p=polar(V(0,1.866,0),1.393,.48+i*tau/5)
   g.box(p.x,p.y,p.z,.051,2.472,.045,lead,6)
  }
  for(let j of [-1,1]){
   g.tube([V(.254*j,.253,1.54),V(.254*j,3.417,1.54),V(.254*j,3.67,1.367),V(.254*j,3.67,1.099),V(.254*j,3.456,.983)],.03,slate,6)
   for(let h of [.675,2.78])g.rod(V(.254*j,h,1.299),V(.254*j,h,1.571),.03,lead,6)
  }
  for(let i=0;i<10;i++)g.box(0,.45+.306*i,1.542,.585,.043,.059,al,6)
  for(let j=0;j<2;j++){
   const s=.614+1.627*j
   g.tube([V(1.273,s,.43*j),V(1.652,s,.43*j),V(1.81,s-.166,.43*j),V(1.81,0,.43*j)],.082,bronze,6,9)
   g.cyl(1.81,s-.278,.43*j,.128,.107,lead,6,9)
  }
 })
 w.template('机电 · 天窗',g=>{
  g.box(0,.293,0,3.817,.57,7.834,edge,20)
  const p=(j,x=0,y=0)=>V(1.882*cos(j*pi/10),.558+1.133*sin(j*pi/10)+y,x)
  for(let i=0;i<10;i++){
   g.quad(p(i,-3.819),p(i+1,-3.819),p(i+1,3.819),p(i,3.819),0x477275,1)
   for(let j of [-1,1])g.tri(p(i,3.803*j),p(i+1,3.803*j),V(0,.567,3.803*j),0x5b7971,1)
   g.rod(p(i,-3.84),p(i,3.84),.037,al,6,5)
  }
  g.rod(p(10,-3.84),p(10,3.84),.037,al,6,5)
  for(let j=0;j<7;j++)g.tube(samples(10,u=>p(10*u,-3.82+j*1.273,.03)),.073,al,6,5)
  for(let i of [-1,1]){
   for(let j of [-1,1])g.box(i*.76,1.018,3.82*j,.067,.96,.121,al,6)
   g.box(i*1.922,.613,0,.179,.113,7.881,al,6)
  }
 })
 w.template('机电 · 检修门',g=>{
  g.box(0,1.497,0,3.482,2.993,3.188,ash,20)
  g.box(0,2.96,0,3.798,.164,3.564,slate,6)
  g.box(0,3.068,0,3.44,.066,3.237,al,6)
  g.box(.741,1.172,1.622,1.263,2.34,.137,iron,6)
  g.box(.741,1.097,1.712,1.106,2.16,.059,green,6)
  g.box(.29,1.013,1.784,.217,.047,.091,al,6)
  g.box(-.812,1.317,1.629,1.369,1.628,.134,iron,6)
  for(let i=0;i<12;i++)g.box(-.819,.587+.131*i,1.711,1.443,.091,.147,bronze,6)
  g.box(.094,2.494,1.823,3.467,.109,.76,lead,6)
  g.box(.739,2.408,1.681,.612,.058,.096,0xffeabc,27)
  g.box(.749,.064,1.999,1.574,.128,.443,ash,20)
  for(let s of [-1,1])for(let j=0;j<3;j++){
   let z=(j-1)*1.393
   g.box(s*1.746,1.485,z,.099,2.92,.103,copper,6)
  }
 })
}
// A louvred well with an open access side and hot/cold lines connecting every unit.
function plant(g,w,p,n,variant=0,scale=1){
 let L=(n*2.63+.322)*scale
 const m=(u,h,v)=>P(p,u*scale,h*scale,v*scale)
 for(let s of [-1,1]){
  g.box(p.x,p.y+.099*scale,p.z+.733*s*scale,L,.195*scale,.397*scale,edge,20)
  for(let i=0;i<=n;i++){
   let d=L*(i/n-.5)
   g.box(p.x+d,p.y+.929*scale,p.z+s*1.515*scale,.111*scale,1.844*scale,.097*scale,iron,6)
  }
  for(let t=0;t<9;t++){
   const y=.318+t*.179,front=s===1
   if(!front||!variant){
    let width=front?L-1.306*scale:L
    g.box(p.x+(front?-.653*scale:0),p.y+y*scale,p.z+1.541*scale*s,width,.109*scale,.146*scale,variant?0x8d8c79:bronze,6)
   }
   g.box(p.x+s*L/2,p.y+y*scale,p.z,.127*scale,.102*scale,3.058*scale,bronze,6)
  }
  g.box(p.x,p.y+1.863*scale,p.z+s*1.535*scale,L+.14*scale,.073*scale,.221*scale,lead,6)
  const d=s===1?1.723:2.007
  let a=m(-L/(2*scale)+.294,.294,d),b=m(L/(2*scale)+.211,.294,d)
  g.tube([P(a,0,-.292*scale,0),P(a,0,-.111*scale,0),P(a,.132*scale,0,0),b,P(b,.158*scale,-.112*scale,0),P(b,.158*scale,-.291*scale,0)],.09*scale,s===1?al:copper,6,7)
 }
 for(let j=0;j<n;j++){
  let u=(j-(n-1)/2)*2.633,q=m(u,.191,0)
  w.instance('park','屋面 · 风机',q.x,q.y,q.z,.957*scale,0,{dist:369})
  let a=m(u,.163,1.871)
  g.box(a.x,a.y,a.z,.168*scale,.195*scale,.677*scale,edge,20)
  for(let s of [-1,1]){
   let x=u+s*.334,z=s===1?1.723:2.007
   g.tube([m(x,.297,z),m(x,.782,z),m(x,.937,z-.166),m(x,.937,.921)],.065*scale,s===1?al:copper,6,6)
   let a=m(x,.52,z)
   g.cyl(a.x,a.y,a.z,.099*scale,.141*scale,iron,6,7)
  }
 }
}
function collectors(g,w,y,x,z,cols,rows,scale=1){
 for(let j=0;j<rows;j++){
  const z0=z+j*3.124*scale
  for(let i=0;i<cols;i++)w.instance('park','屋面 · 集热',x+(i-(cols-1)/2)*5.422*scale,y,z0,scale,0,{dist:581})
  // Conductors on a channel under the modules, returning to the inverter.
  const X=x+(cols*2.711+.37)*scale
  g.box((x+X-cols*2.711*scale)/2,y+.143*scale,z0,cols*5.422*scale+.373*scale,.108*scale,.186*scale,lead,6)
  if(j===0){
   g.box(X,y+.18*scale,z+(rows-1)*1.562*scale,.27*scale,.192*scale,((rows-1)*3.124+.43)*scale,edge,6)
   g.box(X,y+.613*scale,z,.446*scale,1.106*scale,.932*scale,al,6)
   g.box(X,y+.709*scale,z+.474*scale,.328*scale,.298*scale,.025,iron,6)
  }
 }
}
function oldDeck(w,g,{x,z,d,r,height,id}){
 const y=height+4.119,A=r*.625,B=d*.575
 const p=(u,v,h=0)=>V(x+u,y+h,z+v)
 const at=(key,u,v,s=1,a=0)=>w.instance('park',key,x+u,y,z+v,s,a,{dist:583})
 // Folding standing seams, stone coping, maintenance rail and a drain.
 for(let j=1;j<floor(2*A/.766);j++){
  g.box(x-A+.766*j,y+.008,z,.029,.033,B*1.986,edge,6)
 }
 for(let s of [-1,1]){
  for(let [a,b] of [[p(-A,s*B),p(A,s*B)],[p(s*A,-B),p(s*A,B)]]){
   let L=a.distanceTo(b),N=Math.ceil(L/2.346)
   const point=(i,h)=>P(lerp(a,b,i/N),0,h,0)
   for(let h of [.14,.571,1.026])g.rod(point(0,h),point(N,h),h<.211?.187:.033,h<.211?ash:bronze,h<.211?23:6,6)
   for(let i=0;i<=N;i++)g.rod(point(i,.174),point(i,1.065),.047,iron,6)
  }
  let a=p(-A+.421,s*(B-.519),.034),b=p(A-.36,s*(B-.519),.034)
  g.rod(a,b,.078,lead,6,5)
  for(let v of [a,b])g.cyl(v.x,v.y+.028,v.z,.207,.099,al,6,12)
 }
 // A stepped service route with a metal kerb. Set the clock-tower side aside.
 const M=id===6?-5.04:-A+1.52
 for(let j=0;j<(A-1.55-M)/.836;j++)g.box(x+M+j*.836,y+.063,z-.764,.801,.099,1.106,0x8f8471,20)
 let plantSide=-B+3.51
 if(id===6){
  plant(g,w,p(1.01,plantSide),3,1)
  at('机电 · 检修门',9.69,plantSide)
  collectors(g,w,y,x+4.41,z+2.01,3,2)
  g.box(x+14.346,y+.33,z-2.736,.324,.667,11.97,lead,6)
  g.box(x+14.346,y+.717,z-2.736,.496,.121,12.021,al,6)
 }else if(id===12){
  // Theatre. Two glazed strips admit daylight to the rehearsal rooms.
  for(let d of [0,4.85])at('机电 · 天窗',-A+4.12+d,4.328)
  at('机电 · 检修门',A-3.72,plantSide)
  plant(g,w,p(1.294,plantSide+.26),4)
  at('机电 · 水箱',-A+4.29,plantSide)
  collectors(g,w,y,x+3.92,z+2.31,2,3)
 }else{
  const n=id===8?5:id===10?4:3,scale=id>20?.881:1
  at('机电 · 水箱',A-3.671,plantSide,.797*scale)
  plant(g,w,p(-.383,plantSide),n,id%2,scale)
  at('机电 · 检修门',-A+3.959,plantSide,scale)
  const cols=floor((A*2-3.26)/5.422),rows=floor((B-2.38)/3.124)
  if(id===8){
   collectors(g,w,y,x-4.481,z+2.298,4,3)
   at('机电 · 天窗',A-5.072,4.862,1)
  }else{
   collectors(g,w,y,x-.722,z+2.032,cols,rows)
  }
  for(let j=0;j<2;j++){
   const h=.304-.163*j
   g.tube([p(A-3.695+j*.31,plantSide,h),p(A-3.695+j*.31,plantSide+2.241+.313*j,h),p(n*1.31*scale-.22,plantSide+2.241+.313*j,h),p(n*1.31*scale-.47,plantSide+1.723*scale,h)],.068,j?copper:lead,6,6)
  }
 }
}
function newDeck(w,g,{id,x,z,height:y,r,d}){
 const a=min(r*.87,12),b=min(d*.81,11.86)
 // Fluted air intake. The solar canopy rests on the equipment enclosure.
 for(let s of [-1,1]){
  g.box(x+s*a*.5,y+.93,z,.124,1.677,b*.929,iron,6)
  for(let i=0;i<10;i++)g.box(x+s*(a*.5+.121),y+.249+.149*i,z,.191,.074,b*.921,al,6)
  for(let i=-3;i<=3;i++)g.box(x+s*(a*.5+.176),y+.973,z+i*.15*b,.149,1.88,.122,slate,6)
 }
 collectors(g,w,y+1.899,x-.282,z-b*.321,2,3,1.008)
 for(let j of [-1,1]){
  let q=V(x+j*(a/2+2.98),y,z)
  if(id===13&&j===1||id===9&&j===-1){
   w.instance('park','机电 · 检修门',q.x,q.y,q.z,.92,0,{dist:410})
  }else{
   plant(g,w,q,1,j>0?.61:0,.976)
  }
 }
}
export function roof(w,s){
 if(s.style==='fig'){
  w.instance('park','屋面 · 温室',s.x,s.height+.016,s.z,1,0,{dist:710})
  for(let z of [-1,1])for(let k=-3;k<=3;k++)w.instance('park','shrub',s.x+k*1.36,s.height+.994,s.z+z*1.56,.81,0,{dist:314})
 }else if(s.style==='media'&&s.id!==11||s.style==='heritage'||s.style==='deco'){
  w.chunk('park',s.name+' · 屋面',(g)=>s.style==='media'?newDeck(w,g,s):oldDeck(w,g,s),{dist:615})
 }
}
