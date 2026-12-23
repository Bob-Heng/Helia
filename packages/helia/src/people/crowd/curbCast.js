import {V,P,abs,min,max,sin,cos,atan2,hypot,floor,tau,rng} from '../../core/geo.js'
import {carry} from '../animation/carry.js'
// Supplemental cast, appended after the normal pass to retain every resident's
// original identity, walking timetable, wardrobe and relationship.
export function curbCast(w){
 const random=rng(7162863),extra=[],roles=w.stats.curbCast={}
 const make=(p,angle,mode,h,tag,options={})=>{
  const walkId=w.folk.length
  const o={p,walkId,mode,phase:random(0,tau),s:floor(random(0,14)),scale:random(.9,1.032),a:angle,h,publicUse:tag,...options}
  o.carry=carry(o,walkId)
  w.folk.push(o);extra.push(o)
  roles[tag]=1+(roles[tag]||0)
  return o
 }
 const observe=b=>{
  const t=b.tangent,n=b.normal
  return (u,v)=>V(b.x+t.x*u+n.x*v,0,b.z+t.z*u+n.z*v)
 }
 for(let b of w.network.stops){
  const here=observe(b),t=b.tangent,n=b.normal
  const key=b.code,side=atan2(-n.x,-n.z)
  const idle=['E08','N05','W04','E03'].includes(key)
  const rush=['W01','W02','N04','N03','E01','E04'].includes(key)
  const sign=here(.916,1.102),seats=['E07','W01','N04','E02','W05','N06','E05','W02']
  if(seats.includes(key)){
   let a=side+random(-.038,.038)
   const i=key==='W02'||key==='N04'||key==='E02'
   make(here(i?-1.949:-.966,.725),a,'sit',.262,'候车坐席',{bay:key,look:'pickUp',watch:b})
  }
  if(!idle){
   const angle=atan2(-n.x-t.x*.61,-n.z-t.z*.61)+random(-.371,.331)
   const p=here(random(2.121,2.778),random(-.523,.361))
   make(p,angle,'idle',.252,'候车',{bay:key,watch:b,look:'pickUp'})
  }
  if(rush){
   const read=['W02','N03','E04'].includes(key)
   const p=here(read?1.261:random(-3.709,-2.772),read?-.169:-.526)
   let a=read?atan2(sign.x-p.x,sign.z-p.z):atan2(-n.x+t.x*.16,-n.z+t.z*.16)
   if(!read)a+=random(-.61,.421)
   make(p,a,'idle',.252,read?'读站牌':'候车',read?{bay:key,look:'stopMap',post:sign}:{bay:key,look:'pickUp',watch:b})
  }
 }
 for(let [m,a,tag] of w.quaySeats){
  if(tag==='shade'){
   if(random()<.24)continue
   const u=[-2.181,-.77,.736,2.217][floor(random(0,4))]
   let angle=atan2(sin(a),-cos(a))
   make(m(u,1.195),angle,'sit',.136,'纳凉')
   if(random()<.57)make(m(u>0?u-1.57:u+1.57,1.195),angle-.05,'sit',.136,'纳凉')
  }else if(tag==='terrace'){
   if(random()<.31)continue
   const x=atan2(cos(a),sin(a))
   let first=random()>.5?-1:1
   make(m(.787*first,0),first===1?x+Math.PI:x,'cafe',.067,'外摆')
   if(random()<.821)make(m(-.787*first,0),first===1?x:x+Math.PI,'cafe',.067,'外摆')
  }else if(tag==='kiosk'){
   const a1=atan2(-sin(a),cos(a))
   make(m(-.361,-1.123),a1+.067,'serve',.071,'摊主')
   if(random()<.94)make(m(.132,1.253),a1+Math.PI+.26,'shop',.071,'顾客')
  }
 }
 w.curbCast=extra
 // Limit candidate vehicles to journeys that actually pass this stop.
 // This is evaluated from track times, not the renderer's previous frame.
 for(let o of extra)if(o.watch){
  const b=o.watch
  if(!b.approach)b.approach=w.cityCars.filter(v=>v.userData.streets?.has(b.street)).map(q=>q.userData.track)
 }
}
