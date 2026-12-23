// Plan coordinates in metres. Cardinal directions in clockwise order
// (+Z is south). 'face' always points *towards* the approaching reader.
import {nodes,mLinks,wells} from '../../world/layout/plan.js'
import {metroMouths} from '../../transport/rail/stationMap.js'
import {curveFor} from '../../transport/walking/below.js'

export const stationHalf=2.938
export const delta=[[1,0],[0,1],[-1,0],[0,-1]]
export const along=(p,d,r)=>[p.x+delta[d][0]*r,p.z+delta[d][1]*r]
const direction=(a,b)=>a.x!==b.x?a.x<b.x?0:2:a.z<b.z?1:3
export const side=(d,face)=>['back','left','up','right'][(4+d-face)%4]
const neighbours=nodes.map(()=>Array(4).fill(null))
for(let [a,b] of mLinks){
 const d=direction(nodes[a],nodes[b])
 neighbours[a][d]=nodes[b].code
 neighbours[b][(d+2)%4]=nodes[a].code
}
// A second destination is only shown on the branch that reaches it.
const beyond={
 A2:{1:'M03A'},A3:{1:'M04A'},
 B1:{0:'PBW',1:'M02A'},B2:{0:'AM',1:'M03A',2:'PBE'},B3:{0:'AM',1:'M04A'},B4:{1:'IT',2:'AM'},
 C1:{0:'M02A'},C2:{0:'M03B',2:'M03A'},C3:{0:'M04B',2:'M04A'},C4:{2:'M05A'},
 D2:{3:'M03B'}
}
neighbours[7][1]='SG'
neighbours[11][3]='IT'
const way=(d,id,also=null,via=[])=>({d,id,also,via})
const point=(d,id,via=[])=>way(d,id,null,via)
export function signLocations(){
 const list=[]
 const add=(key,group,x,z,face,front,reverse=[],options={})=>{
  list.push({key,group,x,z,face,front,reverse,width:5.46,height:1.19,h:3.072,soffit:3.965,...options})
 }
 // Each approach points to its own side of the central lift. Force routes
 // out through the signed opening, even where another nearby mall connects.
 for(const n of nodes){
  const arms=neighbours[n.id]
  if(!arms.some(Boolean))continue
  const forks=[]
  arms.forEach((name,d)=>{
   if(!name)return
   const via=name==='SG'?[[n.x+15.94,n.z+19.42]]:[along(n,d,19.46)]
   if(name==='D2'||name==='C2'&&n.id===13)via.push(along(n,d,31))
   forks.push(way(d,name,beyond[n.code]?.[d],via))
  })
  for(const f of forks){
   const d=f.d
   if(n.id===7&&d===1)continue // the greenhouse has an offset throat
   const [x,z]=along(n,d,16.412)
   const front=forks.slice()
   // Never assign a turn to a blank wall. The remaining slots describe
   // the building's own lift or the point of arrival.
   if(forks.length<4)front.push(point(4,'L'+n.code))
   if(forks.length===1)front.push(point(2,'P'+n.code))
   add(n.code+d,'hall',x,z,d,front,[f],{here:n.code})
  }
 }
 // Stations in the centre open off the commercial floor. One side of the
 // aisle leads to street level and the other descends to the concourse.
 for(const m of metroMouths.filter(p=>!p.outer)){
  const id='0'+(m.k+1)+m.key,x=m.x,first=m.k===1||m.k===2&&m.key==='A'
  const a=first?'C1':x>72?'C3':'C2',b=first?'C2':x>72?'C4':'C3'
  const out=m.s===1?1:3,hall=(out+2)%4
  const arms=[way(0,b,m.k===4?'IT':null,[[x+4.6,72]]),way(2,a,first?m.k===1?'PBW':'PBE':null,[[x-4.6,72]]),point(hall,'M'+id),point(out,'X'+id)]
  for(let d=0;d<4;d++){
   const [X,Z]=along({x,z:72},d,stationHalf)
   add('T'+id+d,'metro',X,Z,d,arms,[],{width:5.127,height:1.151,soffit:3.854})
  }
 }
 // Garden mouths hang from the existing lintels. No poles in the gardens.
 wells.forEach(([x,z],i)=>{
  const a=nodes.find(n=>n.x===x-72&&n.z===z).code,b=nodes.find(n=>n.x===x+72&&n.z===z).code
  const more=i===0?['M02A','M03A']:i===1?['M04B','M05A']:i===2?[null,'PBE']:['AM',null]
  const ways=[way(2,a,more[0]),way(0,b,more[1]),point(3,'W'+i+'N'),point(1,'W'+i+'S')]
  for(const d of [0,2]){
   const X=x+delta[d][0]*23.718
   add('W'+i+d,'court',X,z,d,ways,[ways[d===0?1:0]],{width:5.68,h:3.115,soffit:4.018})
  }
 })
 // Gallery junctions. The mirror court has an open roof; use the
 // three covered approaches, including a reverse face above the steps.
 const retail=(id,x,z,d,front,reverse=[],option={})=>add(id,'retail',x,z,d,front,reverse,
  {tag:'PB',place:'镜池横街',en:'Mirror Walk',width:4.96,h:2.953,height:1.075,soffit:3.79,...option})
 const atrium={soffit:4.406,h:3.186,height:1.15,width:5.28}
 for(let i of [0,1]){
  const x=i?-114.12:-190.41,z=i?23.69:21.36
  const d=i?2:0,pass=i?'PBE':'PBW',next=i?'M03A':'M02A',town=i?'C2':'C1'
  const path=i?[[-132,23.69]]:[[-173.65,21.36]]
  const choices=[way(3,pass,i?'B2':null,[[x,9.06]]),way(d,'ME',null,path),
   i?way(1,'M03A','PC2m',[[x,31]]):way(1,town,next,[[x,34]])]
  const id=i?'QE':'QW'
  // Keep the middle of the T clear. A double-sided blade across the
  // middle otherwise masks the third face when turning out of the mall.
  retail(id+'0',x,z+5.61,1,choices,[choices[2]])
  retail(id+'N',x,z-5.61,3,choices,[choices[0]])
  retail(id+'1',x+(i?-6.276:4.95),z,d,choices,[point(d,'ME',path)],atrium)
  // Leaving a wing onto the station spine. A passenger entering via a
  // station can use the reverse to decide which mall entrance to take.
  const v=[[x,71.44]]
  retail(id+'2',x,62.54,3,
   [i?way(0,town,next,v):point(0,next,v),point(2,'C1',v),point(3,pass)],
   [point(3,pass)],{place:'折光湾',en:'Prism Bay'})
 }
 retail('QN',-114.32,-62.524,1,
  [point(0,'B2'),point(2,'B1'),point(1,'PBE')],[point(1,'PBE')],{place:'折光湾',en:'Prism Bay'})
 const gallery=[
  way(0,'C2','M03A',[[-130.68,23.69]]),
  point(1,'ME',[[-151,23.5]]),
  way(2,'C1','M02A',[[-173.4,21.36]]),
  point(3,'LPB',[[-151,10.57]])
 ]
 retail('MW',-167.182,21.414,2,gallery,[gallery[2]],atrium)
 retail('ME',-134.558,23.65,0,gallery,[gallery[0]],atrium)
 retail('MN',-151,12.321,3,gallery,gallery,atrium)
 const ink={tag:'IT',place:'接站廊',en:'Station link',soffit:4.291}
 retail('ICT',216,38.145,1,[point(3,'IT'),way(1,'C4','M05A'),way(0,'PC4m','SG',[[216.4,28.47],[222,28.1]])],[way(1,'C4','M05A')],ink)
 retail('IS',234.382,-7.593,1,[way(3,'SG','B4')],[way(1,'IT','M05A')],{...ink,width:4.287,height:.981,h:3.127})
 retail('IN',232,-52.12,1,[point(3,'B4')],[way(1,'SG','IT')],{...ink,width:4.14,height:.981,h:3.127})
 retail('AM',110.51,-80.85,3,[point(0,'B4'),way(2,'B3','M04A'),point(3,'AM')],[point(3,'AM')],
  {tag:'AM',place:'南门厅',en:'South lobby',h:3.08,soffit:4.274})
 // Reassurance where a winding link hides the next lobby. Follow the
 // tangent instead of the chord between the buildings.
 for(const [a,b] of mLinks){
  const left=nodes[a],right=nodes[b],curve=curveFor(left,right)
  const d=direction(left,right),f=(d+2)%4
  if(!curve&&left.z===right.z&&Math.abs((left.x+right.x)/2)===144)continue
  if(a===9&&b===10)continue // both station mouths are already visible
  const j=a===1&&b===2?60:61
  const {x,z}=curve?curve[j]:{x:(left.x+right.x)/2,z:(left.z+right.z)/2}
  const angle=curve?Math.atan2(curve[j+2].z-curve[j-2].z,curve[j+2].x-curve[j-2].x)+Math.PI*.5:f===2?Math.PI*.5:Math.PI
  const name=a+'-'+b
  const station=({'1-5':'M03A','2-6':'M04A','4-8':'M02A','5-9':'M03A','6-10':'M04A'})[name]
  const other=name==='9-13'?'M03B':null,dual=station||other
  add('G'+name,'passage',x,z,f,[way(d,right.code,station)],[way(f,left.code,other)],
   {angle,width:dual?4.417:4.105,height:dual?.961:.825,h:dual?3.101:3.276})
 }
 return list
}
