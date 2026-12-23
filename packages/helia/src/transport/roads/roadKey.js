// One legend shared by the atlas, excursion previews, cutaway and the gallery.
// Route identity is independent of depth: the same ring changes level four times.
import {districts} from '../../world/layout/avenues.js'
const mouths=districts.flatMap(d=>d.portals.map(p=>({...p,region:p.id==='E3'?'芦湾':d.district})))
export const gatewayArea=id=>mouths.find(p=>p.id===id)?.region
export const exitAt=k=>mouths.find(p=>p.k===k&&!p.into).id
export const roadPalette={
 ring:{title:'内环',day:'#ce4525',dark:'#ff9546',width:9.7},
 arterial:{title:'主干道',day:'#176c88',dark:'#51c2d8',width:7.2},
 link:{title:'联络道',day:'#798277',dark:'#a0acb9',width:4.6}
}
export const roadOrder=['link','arterial','ring']
export const groups=[['A','B'],[],['C','D'],[]]
// A ring sign describes the very next exit with garage access. An entry
// describes the first pair the driver will meet, in left-to-right order.
// Keep address IDs as internal keys. Parking uses zone + destination only.
export const onRing=k=>groups[(k+(k%2?1:2))%4]
export const outerGroup=k=>k===0?'A':'D',returnGroup=k=>k===0?'B':'C'
export const pairOf=k=>[returnGroup(k),outerGroup(k)]
export const inletZones=k=>k%2?onRing(k):[outerGroup(k),returnGroup(k)]
export const zoneOf=n=>n.code[0]+'区'
export const parkingName=n=>zoneOf(n)+' · '+n.name
export const followingZones=(k,inside,more)=>{
 const [b,a]=pairOf(k),zone=inside?b:a,next=inside?a:b
 return more?[zone,next]:[next]
}
export const zoneText=zones=>zones.map(x=>x+'区').join(' · ')
// Same first choice in the car, on the overhead signs and in the atlas.
export const entryChoice=k=>k%2?
 [{dir:'up',title:exitAt(k)+' 出口',zones:[]},{dir:'ne',title:'',zones:inletZones(k)}]:
 inletZones(k).map((zone,i)=>({dir:i?'up':'nw',title:'',zones:[zone]}))
export const entryName=(k,i)=>{
 const {title,zones}=entryChoice(k)[i]
 return title||zoneText(zones)
}
// Each arrow comes from a permitted junction movement, including both
// branches after the short, two-lane turn onto Garden West.
export const exitTurns=l=>[l.a.in,l.a.inR].map(node=>node.edges.map(turn=>{
 const onward=turn.b.edges.find(e=>e.kind==='单行街'&&e.lane!==undefined)
 return {turn,branch:onward?onward.b.edges[0]:turn}
}))
export const roleOf=e=>e.role||(e.collector||e.portal?'link':e.layer==='tunnel'?e.kind==='换层匝道'?'ring':'arterial':'surface')
export const darkRoad=key=>parseInt(roadPalette[key].dark.slice(1),16)
export function legend(el,scene=false){
 el.replaceChildren()
 el.classList.add('routeLegend')
 for(let role of ['ring','arterial','link']){
  const row=document.createElement('span'),paint=roadPalette[role]
  row.style.setProperty('--ink',scene?paint.dark:paint.day)
  row.style.setProperty('--weight',Math.round((paint.width-1)*.65)+'px')
  row.textContent=paint.title
  el.append(row)
 }
}
