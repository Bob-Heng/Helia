// M-level wayfinding. Display strings are generated from the same station
// mouths, building codes and walkable locations as the route planner.
import {V,steel,brass,pi,cos,sin} from '../../core/geo.js'
import {nodes,carNodes} from '../../world/layout/plan.js'
import {metroMouths} from '../../transport/rail/stationMap.js'
import {side,signLocations,stationHalf} from './concoursePlan.js'
import {ranges} from '../../generated/signRanges.js'

const places=Object.fromEntries(nodes.map(n=>[n.code,{code:n.code,title:n.name,sub:n.en}]))
for(const n of nodes){
 const car=carNodes.includes(n.id),m1=n.z===72
 places['L'+n.code]={title:n.name,icon:'lift',sub:'电梯  G'+(car?' · P1':'')+(m1?' · M1':'')}
 if(car)places['P'+n.code]={code:'P1',title:n.name+'车库',sub:'Parking'}
}
Object.assign(places,{
 AM:{code:'AM',title:'琥珀环庭',sub:'Amber Court'},
 LPB:{title:'折光湾客梯',icon:'lift',sub:'电梯  M2 · G · 2–8F'},
 PBW:{code:'PB',title:'折光湾西庭',sub:'West Atrium'},
 PBE:{code:'PB',title:'折光湾东庭',sub:'East Atrium'},
 ME:{code:'PB',title:'镜水阶庭',sub:'Mirror Court'},
 IT:{code:'IT',title:'漫潮社',sub:'Exhibition Hall'},
 SG:{code:'SG',title:'种子庭',sub:'Greenhouse'},
 PC2m:{code:'P1',title:'千叶车库',sub:'South parking'},
 PC4m:{code:'P1',title:'望海车库',sub:'East parking'}
})
for(const m of metroMouths.filter(p=>!p.outer)){
 const id='0'+(m.k+1)+m.key,n=nodes[7+m.k]
 places['M'+id]={code:'M1',key:m.key,title:n.name+'站',sub:m.key+'口 · 进站'}
 places['X'+id]={code:'G',title:m.title,sub:m.key+'口 · 地面'}
}
for(let i=0;i<4;i++){
 places['W'+i+'N']={code:'G',title:'北侧公园',sub:'North stairs'}
 places['W'+i+'S']={code:'G',title:'南侧公园',sub:'South stairs'}
}
const length=(key,id)=>ranges[key][id]+' m'
function front(spec,branches=spec.front,face=spec.face){
 const {key,here}=spec
 const forks=branches.map(({d,id,also})=>{
  const {code,sub,title,icon}=places[id]
  const dir=d<4?side(d,face):null
  const next=places[also]
  const subtitle=next?(next.code==='M1'?'M1  '+next.title+' '+next.key+'口':next.code+'  '+next.title):
   icon?sub:code==='M1'||code==='G'||code==='P1'?code+'  '+sub:code+' · G   '+sub
  return {dir,title:next&&code==='M1'?title+' '+places[id].key+'口':title,note:length(key,id),sub:subtitle,extra:next?length(key,also):null,rail:next?.code==='M1'||code==='M1',icon}
 })
 const place=spec.place||'地下商街'
 if(forks.length===3)forks.push({title:place,sub:spec.en||'Shopping arcade',tag:spec.tag||here})
 return {title:here?places[here].title:place,tone:spec.group==='metro'?'rail':spec.tag==='AM'?'bronze':'ink',forks}
}
function onward({key},[{id,also}]){
 const tone=key==='AM'?'bronze':'ink',dir='up'
 if(also){
  const row=id=>{
   const {title,code,key:gate}=places[id]
   return {dir,title:title+(gate?' '+gate+'口':''),code,note:length(key,id)}
  }
  return {title:places[id].title,tone,lanes:[row(id),row(also)]}
 }
 return {...places[id],tone,dir,note:length(key,id)}
}
export function concourseGuide(w){
 const marks=w.trailSigns=[]
 for(const spec of signLocations()){
  const {key,group,x,z,width:b,height:h,soffit}=spec
  const y=-5+spec.h,a=spec.angle??(spec.face-1)*pi*.5
  const frontFace=spec.front.length===1?onward(spec,spec.front):front(spec)
  const reverse=spec.reverse.length>1?front(spec,spec.reverse,(spec.face+2)%4):spec.reverse.length?onward(spec,spec.reverse):null
  marks.push({key,group,x,y,z,a,w:b,h,front:frontFace,reverse})
  w.chunk('concourse','商街导视 · '+key,g=>{
   const dx=cos(a),dz=sin(a),depth=h*.061
   g.way(frontFace,x,y,z,b,h,a,reverse)
   if(group==='metro'){
    // Close the corners of the four-faced station lantern. Opposite
    // panels take the thickness of the returns, avoiding coincident faces.
    const edge=b/2+.014,gap=stationHalf-(spec.face%2?depth*2:0)-edge
    for(let s of [-1,1]){
     const t=s*(edge+gap/2)
     g.box(x+dx*t+depth*dz,y,z+dz*t-depth*dx,gap,h+.026,depth*1.99,0x465253,6,a)
    }
    g.box(x+depth*dz,y-h/2-.026,z-depth*dx,b-.133,.024,.042,0xffeed3,27,a)
   }
   for(let s of [-1,1]){
    const X=x+s*b*.344*dx+depth*dz,Z=z+s*b*.344*dz-depth*dx
    const low=y+h/2
    g.rod(V(X,low,Z),V(X,soffit-5,Z),.022,group==='hall'?brass:steel,6,6)
   }
  },{cover:true,dist:104})
 }
}
