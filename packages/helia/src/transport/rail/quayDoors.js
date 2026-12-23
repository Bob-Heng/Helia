// The track side is +X at both N2 stations. Leaves sharing a drive are one
// mesh within each bank. All dimensions are relative to the train centre.
import {V,pi} from '../../core/geo.js'
import {centre,railLevel,level,thresholds,termini,halfTrain,journeyAt} from './islandService.js'
const steel=0xa4aba8,rubber=0x233237,frame=0x273e43,teal=0x1c8576,cream=0xf3e6cf
const amber=0xe3ac54,porcelain=0xd9d4c8,lens=0x659798
export const clearOpening=1.482,throwDistance=.762
export function landing(g,z){
 // Extend the sill to within 45 mm of the outboard door skin.
 g.box(-36.961,level-.128,z,.47,.256,56.2,0x9c9b91,20)
 g.box(-37.151,level-.008,z,.086,.016,56.1,steel,6)
 for(let i=0;i<=8;i++){
  const l=i===0?-28.029:thresholds[i-1]+.773
  const r=i===8?28.029:thresholds[i]-.773
  const n=Math.ceil((r-l)/1.54)
  for(let j=0;j<n;j++){
   const span=(r-l)/n,Z=z+l+span*(j+.5)
   g.box(-36.782,level+.584,Z,.044,1.06,span-.071,lens,25)
   g.box(-36.781,level+.13,Z,.101,.19,span,frame,6)
   g.box(-36.78,level+1.134,Z,.104,.086,span,frame,6)
   g.box(-36.748,level+.732,Z,.019,.079,span,teal,6)
   for(let k of [-1,1]){
    if(k===1&&j<n-1)continue
    g.box(-36.779,level+.588,Z+span*.5*k,.113,1.156,.068,frame,6)
   }
  }
 }
 // Non-slip edge strip, two small raised indicator lamps and a queue
 // marking. The centreline is kept free for people leaving the train.
 for(let [j,d] of thresholds.entries()){
  const Z=z+d
  for(let s of [-1,1]){
   g.box(-36.641,level+.622,Z+.85*s,.142,1.231,.175,frame,6)
   g.box(-36.641,level+1.248,Z+.85*s,.138,.044,.165,0xc8f7db,27)
   g.box(-36.54,level+.788,Z+1.261*s,.052,.289,.729,frame,6)
   g.sign('~8 A  '+String(j+1).padStart(2,'0'),-36.51,level+.788,Z+1.261*s,.691,.227,-pi*.5,'#f5f5e8','#263e41')
   for(let i=0;i<4;i++){
    const t=z+d+s*.666
    g.box(-36.109+.271*i,level+.016,t,.176,.009,.043,cream,0)
   }
   for(let k=0;k<3;k++)g.rod(V(-36.523,level+.008,Z+.126*s+.31*k*s),V(-36.438,level+.008,Z+.126*s+.31*k*s),.012,steel,6,6)
  }
  for(let i of [-1,1])g.rod(V(-36.30,level+.009,Z+.152*i),V(-36.07,level+.009,Z),.021,cream,0,6)
 }
}
function platformLeaf(g,k){
 for(let t of thresholds){
  const Z=t+k*.366
  g.box(-36.933,.635,Z,.036,1.112,.703,0x5a8083,25)
  for(let i of [-1,1])g.box(-36.933,.609,Z+i*.342,.08,1.152,.048,steel,6)
  g.box(-36.933,.16,Z,.074,.185,.697,frame,6)
  g.box(-36.933,1.168,Z,.081,.09,.72,teal,6)
  g.box(-36.901,.732,Z,.032,.078,.68,teal,6)
  g.box(-36.951,1.222,Z,.044,.024,.689,amber,6)
 }
}
function carLeaf(g,k){
 for(let t of thresholds){
  const Z=t+k*.368
  // True glazing in an extruded enamel frame. No opaque box behind it.
  g.box(1.702,1.005,Z,.059,.652,.725,teal,6)
  g.box(1.702,2.601,Z,.059,.238,.725,rubber,6)
  g.box(1.705,1.903,Z,.029,1.196,.618,0x457277,25)
  for(let i of [-1,1]){
   g.box(1.702,1.918,Z+.318*i,.066,1.251,.086,teal,6)
   g.box(1.722,1.918,Z+.281*i,.057,1.258,.033,rubber,6)
   g.box(1.722,1.907+i*.589,Z,.068,.052,.577,rubber,6)
  }
  g.box(1.704,1.633,t+k*.023,.077,2.139,.024,rubber,6)
  g.box(1.742,1.25,Z,.017,.031,.663,amber,6)
  g.box(1.745,.827,Z,.017,.074,.689,porcelain,6)
  g.box(1.751,1.012,Z+.272*k,.013,.232,.024,steel,6)
 }
}
export function stationDrive(w,train){
 const frame=train.update,panels=[],screens=[]
 for(let k of [-1,1]){
  const suffix=k<0?'北扇':'南扇'
  const object=w.chunk('sky','星弦快线 · 车门 '+suffix,g=>carLeaf(g,k),{dynamic:true,dist:354})
  panels.push([object,k])
  for(let i of [0,1]){
   const gate=w.chunk('sky','N2 · '+(i?'光穹':'北汀')+'站台门 '+suffix,g=>platformLeaf(g,k),{dynamic:true,dist:271})
   screens.push([gate,i,k])
  }
 }
 train.update=(d,open=0,station=-1)=>{
  frame(d)
  const z=termini[0]-d+halfTrain
  for(let [o,k] of panels)o.position.set(centre,railLevel,z+k*throwDistance*open)
  for(let [o,i,k] of screens){
   o.position.set(0,level,termini[i]+(i===station?k*throwDistance*open:0))
  }
 }
 const tick=t=>{
  const s=journeyAt(t-(w.highRails?.N2.delay||0))
  train.update(s.position,s.opening,s.end)
 }
 tick(0);w.ticks.push(tick)
 return {panels,screens,tick}
}
