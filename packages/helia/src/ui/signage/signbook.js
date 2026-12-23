import {metroIds,metroNames,places} from '../../world/layout/destinations.js'
import {directory} from './lettering.js'
import {panelFace,lineDiagram} from './wayfinding.js'
const plan=__PLAN__
const $=id=>document.getElementById(id)
const buttons=[]
function plate(id,p){
 if(!p)throw Error('Missing face for '+id)
 let {data,aspect}=p,c=$(id),u=c.getContext('2d')
 c.width=1536;c.height=Math.round(1536/aspect)
 u.scale(c.width/512,c.height/128);panelFace(u,data,aspect)
 c.setAttribute('aria-label',[data.code,data.station,data.title,data.sub].filter(Boolean).join(' '))
}
function choose(k){
 const mark='0'+(k+1)
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)))
 const plates=plan.stations[k]
 plate('here',plates.name);plate('west',plates.west);plate('east',plates.east)
 for(let [target,face] of [['westLine','N'],['eastLine','S']]){
  let id=$(target),c=id.getContext('2d')
  id.width=1536;id.height=384;c.scale(3,3)
  lineDiagram(c,'@M'+k+face)
  id.setAttribute('aria-label',metroNames[k]+'站，'+(face==='N'?'西行':'东行'))
 }
 $('go').textContent='进入'+metroNames[k]+'站 ↗'
 $('go').href='澄屿.html?visit='+(metroIds[k]+1)
}
function show(d){
 const q=plan.directories[d]
 for(let side of ['front','back']){
  let el=$(side);el.width=512;el.height=2048
  let c=el.getContext('2d');c.scale(4,4)
  // The GPU atlas stores vertical plates rotated into a 512×128 strip.
  c.rotate(-Math.PI/2);c.translate(-512,0)
  directory(c,'^D'+d+(side==='front'?'f':'r'),plan)
  el.setAttribute('aria-label',q.name+'街区图'+(side==='front'?'正面':'背面'))
 }
 $('nearby').replaceChildren()
 for(let id of q.ids){
  let p=places[id],el=document.createElement('a')
  el.innerHTML='<span>'+String(id+1).padStart(2,'0')+'</span>'+p.name+'<i>↗</i>'
  el.href='澄屿.html?visit='+(id+1)
  $('nearby').appendChild(el)
 }
 $('view').href='澄屿.html?directory='+(d+1)
}
for(let [k,name] of metroNames.entries()){
 let b=document.createElement('button');b.onclick=()=>choose(k)
 b.innerHTML='<b>0'+(k+1)+'</b>'+name
 document.querySelector('.stations').appendChild(b)
 buttons.push(b)
}
for(let [i,q] of plan.directories.entries())$('choose').appendChild(new Option(q.name,i))
$('choose').onchange=e=>show(Number(e.target.value))
plate('court',plan.public.court);plate('c2',plan.public.c2);plate('exit',plan.public.exit)
choose(2);show(0)
