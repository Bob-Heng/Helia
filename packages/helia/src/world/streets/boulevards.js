import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {surveyWay} from '../layout/foundryPlan.js'
import {terrace} from '../architecture/deck.js'
import {lineHit} from '../../core/polygon.js'
import {correctedWalk,pave} from './footways.js'
const pale=0xddd1bc
export function trail(w,g,pts,width,col=pale,k=3,y=.036,kerb=.093){
 const v=path(pts.map(([x,z])=>V(x,y,z)),max(8,pts.length*8))
 const yard=w.visitor&&surveyWay(pts,y)
 if(yard){
  // Keep the early survey until the residents have been assigned. The
  // final path, map geometry and building-side paving share one spline.
  w.paths.push({pts:v.map(p=>[p.x,p.z]),width,detour:yard,yard:true})
  return yard.v
 }
 const detour=correctedWalk(pts,y,width)
 if(detour){
  pave(g,detour,col,k,kerb)
  w.paths.push({pts:v.map(p=>[p.x,p.z]),width,detour})
  return detour.v
 }
 g.strip(v,width,col,k)
 if(kerb)for(let s of [-1,1])g.strip(v,kerb,0xa78c6c,6,(width*.5-.107)*s,.009)
 w.paths.push({pts:v.map(p=>[p.x,p.z]),width})
 return v
}
export function offPath(w,x,z,r=1.5){
 for(let a of w.paths){
  const p=a.pts
  if(!a.bbox){let x=p.map(m=>m[0]),z=p.map(m=>m[1]);a.bbox=[min(...x)-a.width,max(...x)+a.width,min(...z)-a.width,max(...z)+a.width]}
  let [l,h,u,v]=a.bbox
  if(x<l-r||x>h+r||z<u-r||z>v+r)continue
  for(let j=1;j<p.length;j++)if(lineHit(x,z,p[j-1],p[j],r+.5*a.width))return false
 }
 return true
}
export function boulevards(w){
 terrace(w)
 w.chunk('park','沿街步道 · 街坊与内院',g=>{
  // Cross streets use a shallow raised granite border. Carry the paving
  // datum through to its junction without changing the public walk level.
  let row=0
  const route=(pts,width=5.5,k=22,c=0xc5b99f,y=.043)=>{
   let h=w.visitor&&y===.043?.041+((row++*7)%19)*.00117:y
   return trail(w,g,pts,width,c,k,h)
  }
  // The harbour streets take their bearings from the basin, not from the central transit axis.
  route([[-324,71],[-274,62],[-226,72],[-171,72]],8,22)
  route([[171,72],[213,72],[270,59],[328,92]],7,22)
  route([[-325,-122],[-283,-80],[-228,-72],[-170,-72]],6,23)
  route([[171,-72],[227,-72],[274,-69],[327,-96]],5,23)
  route([[-117,72],[-62,72],[0,72],[72,72],[117,72]],8,3,0xe0d7c5)
  route([[-117,-72],[-76,-72],[-24,-72],[31,-72],[72,-72],[117,-72]],8,3,0xccc4ad)
  route([[-27,-18],[-72,0],[-114,0],[-182,-12],[-212,-8],[-262,-34],[-307,-14]],6)
  route([[25,-14],[67,-3],[128,0],[192,0],[242,8],[265,49]],6)
  route([[-209,-188],[-202,-157],[-172,-135],[-145,-109],[-147,-94]],4.8,24)
  route([[-323,-277],[-273,-252],[-229,-253],[-201,-209],[-169,-191],[-117,-200],[-72,-216],[-28,-221]],7,22)
  route([[-15,-218],[33,-205],[72,-216],[102,-228],[142,-212],[181,-214],[218,-216],[295,-192]],6)
  route([[-220,-322],[-189,-275],[-129,-246],[-106,-230],[-73,-220],[-67,-185]],4,22)
  route([[0,-232],[-26,-279],[0,-332]],9,3)
  route([[-83,-207],[-91,-167],[-84,-123],[-72,-74],[-58,-41],[-73,-4],[-73,73],[-72,105]],7,3)
  route([[72,-225],[75,-189],[85,-156],[77,-118],[72,-72],[71,-22],[61,19],[75,71],[84,102]],7,3,0xddd6c7)
  route([[211,-187],[220,-141],[235,-102],[217,-72],[242,-28],[238,33],[214,72],[215,104]],5)
  route([[-216,-75],[-221,-39],[-214,5],[-219,51],[-216,75],[-245,116],[-254,171],[-224,207],[-201,223]],4.8,22)
  route([[-315,289],[-260,264],[-220,248],[-201,222],[-161,201],[-118,215],[-84,216],[-28,192]],7)
  route([[-84,204],[-60,231],[-66,264],[-103,288],[-114,326]],6)
  route([[31,188],[81,206],[114,230],[146,218],[186,197],[210,193],[213,223],[212,315]],6,22)
  route([[76,188],[94,212],[125,247],[113,283],[157,306],[212,316],[280,304],[317,281]],5,4)
  route([[190,195],[252,211],[282,244],[314,244]],5)
  route([[187,72],[159,98],[145,123],[145,166],[139,199],[113,220]],4.6,22)
  // Paved forecourts stay inside the district boundary, avoiding the four openings.
  const tile=(a,b,c,d,y,k=22,col=0xd4c7b0)=>g.box((a+b)*.5,y-.092,(c+d)*.5,b-a,.184,d-c,col,k)
  tile(-188,-34,97,194,.057,22,0xd3c5ae)
  tile(34,265,98,193,.059,22,0xcebeaa)
  if(!w.visitor)tile(-216,-34,-183,-98,.065,24,0xab9f90)
  tile(33,94,-198,-97,.058,23,0xd6c9af)
  tile(128,209,-198,-97,.058,23,0xd6c9af)
  tile(94,128,-198,-118,.058,23,0xd6c9af)
  tile(90,119,-82,-68,.058,23)
  tile(88,191,-47,-5,.063,22,0xcabca7)
  route([[-211,-106],[-164,-124],[-141,-132],[-109,-145],[-69,-160],[-28,-181]],7,22,0xd1b298,.079)
  route([[25,144],[62,142],[96,134],[139,132],[176,139],[208,151],[265,157]],8.4,3,0xe0ceb6,.075)
  for(let s of [-1,1])g.strip(w.paths.at(-1).pts.map(([x,z])=>V(x,.09,z)),.36,s<0?0x70513c:0xb28249,6,s*3.44)
  route([[-28,144],[-65,144],[-97,144],[-147,144],[-195,140]],8.83,3,0xecdfcd,.073)
  route([[-147,94],[-144,126],[-145,166],[-148,194]],6.2,22,0xc1b596,.084)
  route([[-72,77],[-72,113],[-72,144],[-72,187],[-72,217]],7,22,0xc9bda7,.079)
  route([[-204,73],[-183,105],[-194,155],[-204,190]],4.44,22,0xdcb57c,.078)
 })
}
