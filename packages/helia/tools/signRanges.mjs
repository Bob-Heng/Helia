// Rebuild after changes to walkable geometry (node tools/signRanges.mjs --write).
// Frozen lengths keep searches and the detailed occupancy map off the render loop.
import {packageFile,trialFile} from '../paths.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {signLocations,delta} from '../src/ui/signage/concoursePlan.js'
import {wells,nodes} from '../src/world/layout/plan.js'
import {metroMouths} from '../src/transport/rail/stationMap.js'
import {createFootRouter} from '../src/transport/walking/walkingGraph.js'

const source=process.argv.find(a=>a.endsWith('.pgz'))||packageFile('content/navigation/atlas.pgz')
const b=gunzipSync(readFileSync(source)),offset=b.readUInt32LE(0)+4
const {levels,links}=JSON.parse(b.subarray(4,offset))
const q=levels.find(f=>f.y===-5)
// A route printed in the mezzanine cannot go upstairs and back down, or
// cross over a platform, even if the general router finds a faster route.
const j=Buffer.from(JSON.stringify({levels:[{...q,id:0,pos:0}],links:[]})),header=Buffer.alloc(4)
header.writeUInt32LE(j.length)
const router=createFootRouter(Buffer.concat([header,j,b.subarray(offset+q.pos,offset+q.pos+q.size)]))
const diff=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)
const len=pts=>pts.slice(1).reduce((d,p,i)=>d+diff(p,pts[i]),0)
const goals={},add=(id,l,toDoor=false)=>{
 const walk=toDoor?[l.from]:[l.from,...l.via,l.to]
 ;(goals[id]??=[]).push({walk,title:l.title,key:l.key})
}
for(let o of links){
 if(o.from.y!==-5||o.mode==='belt')continue
 const {from:f,to:t,line:a,key:k,title}=o
 if(o.mode==='lift'){
  if(t.y===0)add('L'+o.id,o,true)
 }else if(k==='首层门廊')add(a,o)
 else if(k==='车库门厅')add('P'+a,o)
 else if(a==='M1'){
  const m=metroMouths.find(p=>Math.abs(f.x-p.x)<.05&&!p.outer&&p.key===k)
  if(!m||k!=='A'&&k!=='B')continue
  if(t.y===0||t.y===-18.4)add((t.y===0?'X':'M')+'0'+(m.k+1)+k,o,t.y!==0)
 }else if(title==='下沉花园'){
  let i=wells.findIndex(([x,z])=>Math.abs(f.x-x)<4&&Math.abs(f.z-z)<11)
  if(i!==-1)add('W'+i+(f.z<wells[i][1]?'N':'S'),o)
 }else if(title==='琥珀环庭'&&t.y===0)add('AM',o)
 else if(title==='折光湾'&&t.y===0)add(k==='西庭'?'PBW':k==='东庭'?'PBE':'ME',o)
 else if(title==='漫潮社'&&t.y===0)add('IT',o)
 else if(title==='种子庭'&&t.y===0)add('SG',o)
 else if(t.y===-12&&a==='PB')add('PC2m',o)
 else if(t.y===-12&&a==='IT')add('PC4m',o)
}
const center=(x,z)=>({x,y:-5,z})
const cache=new Map()
function walk(a,b){
 const k=[a.x,a.z,b.x,b.z].join('/')
 if(cache.has(k))return cache.get(k)
 let p=router.search(a,b)
 if(p.error)throw Error(k+' '+p.error)
 const pts=p.legs[0]?.path||[a,b]
 cache.set(k,pts)
 return pts
}
const report=[],specs=signLocations(),ranges={}
for(const spec of specs){
 const {x,z,key}=spec
 if(key in ranges)throw Error('Duplicate location '+key)
 const lengths=ranges[key]={}
 const start=center(x,z)
 const near=router.nearest(start)
 if(near===null||diff(start,router.pos(near))>.61)throw Error('Bad location '+key+' '+JSON.stringify(start))
 for(const {d,id,also,via} of [...spec.front,...spec.reverse]){
  for(const name of [id,also]){
   if(!name||name in lengths)continue
   if(!goals[name])throw Error('Missing goal '+name+' at '+key)
   const entry=[start,...via.map(([a,b])=>center(a,b))]
   const best=goals[name].map(o=>{
    const {walk:steps}=o
    let a=entry[0],pts=[]
    for(const t of [...entry.slice(1),steps[0]]){
     pts.push(...walk(a,t).slice(0,-1));a=t
    }
    pts.push(...steps)
    return {pts,title:o.title,gate:o.key,distance:len(pts)}
   }).sort((a,b)=>a.distance-b.distance)[0]
   const {distance:r,pts}=best
   if(!Number.isFinite(r)||r<1)throw Error('Check '+key+' '+name)
   lengths[name]=r<25?Math.round(r):5*Math.round(r/5)
   let turns=0
   if(spec.here&&d<4){
    const n=nodes.find(n=>n.code===spec.here),[u,v]=delta[d]
    const p=pts.find(o=>Math.max(Math.abs(o.x-n.x),Math.abs(o.z-n.z))>20.3)
    if(p&&(p.x-n.x)*u+(p.z-n.z)*v<16)turns++
   }
   report.push({key,name,d,turns,marked:lengths[name],...best})
  }
 }
}
const output='// Generated from in-world walking paths by tools/signRanges.mjs. Metres.\nexport const ranges='+JSON.stringify(ranges).replaceAll('},','},\n')+'\n'
if(process.argv.includes('--write'))writeFileSync(packageFile('src/generated/signRanges.js'),output)
if(process.argv.includes('--check')&&readFileSync(packageFile('src/generated/signRanges.js'),'utf8').replaceAll('\r\n','\n')!==output)throw Error('Outdated measurements')
if(process.argv.includes('--report')){
 mkdirSync(trialFile(),{recursive:true})
 writeFileSync(trialFile('walkRanges.json'),JSON.stringify(report))
}
const invalid=report.filter(o=>o.turns)
console.log({sites:specs.length,faces:specs.length+specs.filter(o=>o.reverse.length).length,destinations:report.length,wrongTurn:invalid.map(o=>o.key+'/'+o.name)})
if(invalid.length)process.exitCode=1
