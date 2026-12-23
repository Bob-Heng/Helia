import {nodes} from './plan.js'
import {min,max,atan2,abs} from '../../core/geo.js'
// Positive entry coordinate points out of a building, regardless of which
// side of the pedestrian gallery is in use. A public landing can serve both
// a parking room and the next building along the gallery.
export function retailFlight(n,key,x,z,dx,dz,y,end,run,flights,treads,landing,k,stepsOnly=true){
 const depth=y-end,rise=depth/(flights*treads),stride=(run-landing*(flights-1))/(flights*treads)
 const flat=stepsOnly?.33:.76,ease=stepsOnly?.48:.56
 const q={code:n.code,name:n.name,line:n.code,key,shop:true,stepsOnly,
  x,z,dx,dz,y,end,depth,run,rise,stride,m:treads,n:flights,rest:landing,flat,ease,k,i:4,
  angle:atan2(dz,dx),pitch:depth/(run-flat*2-ease)}
 const r=(stepsOnly?1.216:2.898)+.48
 const X=q.ex=x+dx*run,Z=q.ez=z+dz*run
 q.x0=min(x,X)-r;q.x1=max(x,X)+r;q.z0=min(z,Z)-r;q.z1=max(z,Z)+r
 return q
}
// On the transit spine use the side above the street-to-arcade stair,
// leaving the deeper shafts to the paid concourse on the opposite side.
export const lobbies=[
 [1,1,-1,3],[2,-1,1,1],
 [4,1,-1,1],[5,1,-1,4],[6,1,1,0],
 [8,1,-1,2],[9,1,1,1],[10,-1,1,3],[11,-1,-1,4],
 [13,-1,-1,5]
].map(([id,s,t,k])=>{
 const n=nodes[id],x=a=>n.x+s*a,z=d=>n.z+t*d
 const q=retailFlight(n,'车库门厅',x(44.668),z(15.43),-s,0,-5,-12,14.776,3,14,1.34,k)
 return {n,id,q,s,t,k,x,z}
})
const tide=nodes[6],amber={name:'琥珀环庭',code:'AM'}
export const exchangeSteps=[0,1].map(i=>retailFlight(tide,'P'+(i+1)+' 转层',102.703,-69.385,1,0,-12-i*4.5,-16.5-i*4.5,9.959,2,14,1.401,i?3:0))
// Both flights share the P2 footprint. At that level the far landing
// receives the P1 flight and the near one descends towards P3.
exchangeSteps[0].below=true
exchangeSteps[1].above=true
for(const q of exchangeSteps)q.under=true
export const shareSteps=[0,1].map(i=>retailFlight(amber,i?'展厅 · P2':'食集 · P1',103.2,-83,0,1,-9.5-i*4.5,-12-i*4.5,4.81,1,16,0,i?3:0))
export const garageSteps=[...lobbies.map(p=>p.q),...exchangeSteps,...shareSteps]

// The market escalators turn along a face of the lift drum rather than
// discharging straight into a row of landing doors or through a storefront.
export const buildingSteps=[
 [1,0,-1,3],[2,0,-1,1],[4,0,-1,1],[5,0,-1,4],[6,0,-1,0],[7,1,0,1],
 [8,0,1,0],[9,0,-1,1],[10,0,1,4],[11,0,1,5],[13,0,1,3]
].map(([id,a,b,k])=>{
 const n=nodes[id],r=id===5?10.534:id===9?10.75:11.108
 const dx=-b,dz=a
 const q=retailFlight(n,'首层门廊',n.x+a*r-dx*5.366,n.z+b*r-dz*5.366,dx,dz,0,-5,10.732,2,15,1.621,k,false)
 q.id=id;q.under=true
 return q
})
// Two very different through-block routes. The concourse and busier street
// share the same datum as the other shopping streets. The deep court stops
// north of the two distributor tunnels.
export const prism={
 code:'PB',name:'折光湾',en:'Prism Bay',x:-144,z:-24.5,k:3,lx:-164.7,lz:-37.91,
 levels:[-9.5,-5,0,5,9.5,14,18,22.5,27,31.5],
 index:[
  ['M2','水镜花庭','Reflecting court'],['M','车站市廊','Station arcade'],
  ['1F','折光大道','Prism Avenue'],['2F','艺廊与配饰','Jewellery & art'],
  ['3F','时装与织物','Contemporary fashion'],['4F','器物与家居','Objects & home'],
  ['5F','云廊书店','Skyway books'],['6F','泊岸食集','Harbour kitchens'],
  ['7F','城市艺场','Art forum'],['8F','晴空花园','Sun garden']
 ]
}
export const ink={
 code:'IT',name:'漫潮社',en:'Ink Tide',x:230,z:18.5,k:5,lx:241.81,lz:9.2,
 levels:[-5,0,5,9.5,14,18],
 index:[
  ['M','徽章与卡片','Badges & cards'],['1F','周边首发','Collectibles'],
  ['2F','潮流衣装','Streetwear'],['3F','轨旁食堂','Rail kitchen'],
  ['4F','造型工房','Costume lab'],['5F','潮绘展厅','Fan art fair']
 ]
}
export const precincts=[prism,ink]
export const mallHere=(x,z)=>x> -194.28&&x< -93.72&&z> -43.8&&z<10.66?prism:
 x>209.8&&x<250.2&&z>-3.21&&z<40.24?ink:null
export function mallFloor(point){
 if(point){
  const {x,z,y}=point,shop=mallHere(x,z)
  if(shop){
   const title=shop.index[shop.levels.indexOf(y)]
   if(title)return title[0]+' '+title[1]
  }
 }
 return ''
}
export function centreName(x,y,z){
 const p=mallHere(x,z)
 if(p&&p.levels.includes(y))return p.name
 if(y===-5||y===0){
  if(x>229&&x<247.6&&z> -53&&z<-3.03&&(y===-5||z> -37.6&&z< -18.9))return z> -37.6&&z< -18.9?'种子庭':'温室巷'
  if(y===0&&x>212.432&&x<229.564&&z> -44.668&&z< -4.285)return '东岸育苗圃'
  if(x>-169.32&&x< -132.69&&z>10&&z<39.169)return '镜水阶庭'
  if(y===-5){
   if(x>-194&&x< -108.99&&z>11.5&&z<32.5)return '镜池横街'
   if(x>-194&&x< -186.85&&z>10&&z<64.32)return '西湾社区 · 西廊'
   if(x>-119&&x< -109&&z>10&&z<64.32)return '千叶市集 · 东廊'
   if(x>-119&&x< -109&&z>-64.36&&z<-43.506)return '云帆中心 · 北廊'
   if(abs(x-216)<4.966&&z>40&&z<53.39)return '漫潮社 · 接站廊'
  }
 }
 if(y===-12){
  if(x<-99.328&&x>-118.189&&z>50.539&&z<58.553)return '折光湾 · 千叶车库步厅'
  if(x<-99.328&&x>-110.053&&z<-48.229&&z>-58.553)return '折光湾 · 云帆车库步厅'
  if(x>243.469&&x<248.377&&z>37.699&&z<58.553)return '漫潮社 · 望海车库步厅'
 }
 if(y===18){
  if(abs(x+126.5)<2.454&&z> -68.764&&z<-43.5)return '折光湾 · 云帆飞廊'
  if(abs(x+126.5)<2.454&&z>10&&z<68.764)return '折光湾 · 千叶飞廊'
  if(abs(x-216)<3.084&&z>40&&z<50.534)return '漫潮社 · 望海飞廊'
 }
 return ''
}
const flightStack=(loc,key,x,z,s)=>loc.levels.slice(1).map((y,i)=>{
 const end=loc.levels[i],q=retailFlight(loc,key,x,z-5.366*s,0,s,y,end,10.732,2,y-end<=4?12:y-end<=4.5?14:15,1.616,loc.k,false)
 q.above=i<loc.levels.length-2;q.below=i>0;q.stack=true
 return q
})
export const atriumSteps=[
 ...flightStack(prism,'西庭',-171.8,-24.5,1),
 ...flightStack(prism,'东庭',-116.2,-24.5,-1),
 ...flightStack(ink,'展廊',216.6,18.5,1)
]
export const sideDoors=[
 retailFlight(prism,'北翼 · 云帆车库',-108.42,-43.5,0,-1,-9.5,-12,4.81,1,16,0,3),
 retailFlight(prism,'南翼 · 千叶车库',-116.54,35.86,0,1,-5,-12,14.776,3,14,1.34,3),
 retailFlight(ink,'东翼 · 望海车库',246.48,23,0,1,-5,-12,14.776,3,14,1.34,5)
]
export const poolFlight=retailFlight(prism,'镜水阶庭',-151,36.68,0,-1,0,-5,10.732,2,15,1.616,3,false)
export const plotStair=retailFlight({code:'SG',name:'种子庭'},'温室巷',242.348,-21.38,0,-1,0,-5,10.732,2,15,1.616,3,true)
export const shopFlights=[...garageSteps,...buildingSteps,...atriumSteps,...sideDoors,poolFlight,plotStair]
