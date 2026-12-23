import {teal,brass,glass,deep,white} from '../../core/geo.js'
export const axis=[-216,-72,72,216]
export const nodes=[
 ['北汀学苑','NORTH CAMPUS','大学 · 学生公寓','terrace',86,23,0x437f83],
 ['光谱研究院','SPECTRUM LAB','清洁能源 · 实验室','twist',154,19,0x3a939e],
 ['新芽医学中心','VERDANT HEALTH','医院 · 康复花园','fold',104,25,0x52a499],
 ['东岸工坊','TIDAL WORKS','制造 · 循环利用','wave',73,23,0x548398],
 ['青圃公寓','ORCHARD HOMES','家庭住宅 · 托育','wave',115,22,0x358d83],
 ['云帆中心','CLOUDSAIL','办公 · 会展','sail',162,21,0x347da1],
 ['潮汐交易所','TIDE EXCHANGE','金融 · 办公','twist',136,21,0x247692],
 ['空中农场','SKY HARVEST','垂直农业 · 鲜食','farm',98,24,0x679b78],
 ['西湾社区','WEST BAY','住宅 · 邻里中心','terrace',86,23,0x528f95],
 ['千叶市集','CANOPY MARKET','零售 · 餐饮','fold',76,22,0x3d9390],
 ['穹顶图书馆','LUMEN LIBRARY','图书馆 · 公共课堂','wave',64,25,0x387994],
 ['望海住区','OCEAN RESIDENCE','住宅 · 长者照护','terrace',117,19,0x469391],
 ['潮间体育馆','TIDELINE SPORTS','游泳 · 运动','sport',47,25,0x278697],
 ['镜湾旅居','MIRROR HOTEL','酒店 · 服务公寓','sail',91,18,0x578c9e],
 ['临港公馆','PORT GARDENS','住宅 · 社区诊所','terrace',64,20,0x5a9b89],
 ['海风客运港','BREEZE TERMINAL','渡轮 · 城市服务','port',48,23,0x438296]
].map(([name,en,use,kind,height,r,color],i)=>({id:i,x:axis[i%4],z:axis[Math.floor(i/4)],name,en,use,kind,height,r,color,code:'ABCD'[Math.floor(i/4)]+(1+i%4)}))
// The station cores remain on the transit alignment. Older plots follow the shore.
for(const [i,x,z] of [[0,-210,-198],[3,215,-213],[12,-200,222],[14,101,223],[15,219,226]])Object.assign(nodes[i],{x,z})
export const surfaceOnly=[3,15]
export const mLinks=[[1,2],[1,5],[2,6],[4,5],[5,6],[6,7],[4,8],[5,9],[6,10],[8,9],[9,10],[10,11],[9,13]]
export const glazedLinks=[[2,6],[4,5],[5,6],[6,7],[8,9],[9,10],[10,11],[9,13]]
// Each control point is a survey point on the elevated promenade, not on the vehicle grid.
export const gardenLinks=[
 [0,1,[-169,-198],[-134,-213],[-109,-216]],
 [0,4,[-210,-152],[-228,-127],[-216,-108]],
 [1,5,[-72,-181],[-85,-154],[-78,-117],[-72,-105]],
 [4,8,[-216,-32],[-201,5],[-210,31],[-216,39]],
 [5,9,[-72,-38],[-87,2],[-72,37]],
 [6,10,[72,-35],[58,-7],[60,24],[72,39]],
 [8,12,[-216,106],[-244,134],[-243,172],[-211,185],[-200,190]],
 [10,14,[72,107],[72,143],[101,191]]
]
export const mNodes=[...new Set(mLinks.flat())]
export const carNodes=[1,2,4,5,6,8,9,10,11,13]
export const skyLinks=[...glazedLinks,...gardenLinks]
export function gate(n,l,links=skyLinks){
 const dx=[1,0,-1,0][l],dz=[0,1,0,-1][l]
 return links.some(([a,b])=>{
  if(n.id!==a&&n.id!==b)return false
  let k=nodes[n.id===a?b:a],x=k.x-n.x,z=k.z-n.z
  return dx*x+dz*z>Math.max(Math.abs(dz*x),Math.abs(dx*z))
 })
}
export function service(n){
 return [...(n.id===10?[64]:n.id===2?[24.8]:n.id===13?[95]:[]),...(surfaceOnly.includes(n.id)?[]:[18]),0,...(mNodes.includes(n.id)?[-5]:[]),...(carNodes.includes(n.id)?[-12]:[]),...(n.id===6?[-16.5,-21]:[]),...(n.z===72?[-29]:[])]
}
export const wells=[[-144,72],[144,72],[-144,-72],[144,-72]]
export const pools=[[-21,21,28,68],[-21,21,76,159],[-22,22,-198,-117],[-185,-103,13,36],[103,185,13,36],[-313,-270,-53,61],[270,313,-53,61]]
export const lifts=[{x:-81,z:121},{x:81,z:-121}]
export const levels=[{y:165,title:'日轮观景台',code:'R'},{y:32,title:'海环线站台',code:'L8'},{y:18,title:'云上连廊',code:'L5'},{y:0,title:'花园地面',code:'G'},{y:-5,title:'采光商街',code:'M'},{y:-12,title:'车库与东西干道',code:'B1'},{y:-20,title:'南北干道',code:'B2'},{y:-29,title:'潮汐线地铁',code:'B3'}]
levels.push(...[
 [-18.4,'地铁站厅','B2'],[95,'镜湾 · 海上音台','L26'],[80,'日轮云舱候廊','L22'],[24.8,'新芽 · 康复花园','L7'],
 [64,'穹顶图书馆 · 星图阅览厅','L17'],[28,'百货南座 · 四季菜园','R'],[10.2,'温室与会展平台','L3'],[6,'榕屿里 · 露台','L2'],[5,'琥珀环庭 · 珠宝','L2'],[9.5,'琥珀环庭 · 时装','L3'],[14,'琥珀环庭 · 家居','L4'],
 [22.5,'琥珀环庭 · 设计','L6'],[27,'琥珀环庭 · 美食','L7'],[31.5,'琥珀环庭 · 艺廊','L8'],
 [-9.5,'琥珀环庭 · 食集','M2'],[-14,'琥珀环庭 · 展厅','M3'],[-16.5,'潮汐车库 · 共享车','P2'],[-21,'潮汐车库 · 长时停车','P3']
].map(([y,title,code])=>({y,title,code})))
// Reserve these views during crowd and landscape placement, independently of guide edits.
export const placementExclusions=[
 {"x":-26,"y":0,"z":121},
 {"x":14,"y":0,"z":4},
 {"x":-32,"y":0,"z":180},
 {"x":-37,"y":0,"z":101},
 {"x":-142,"y":0,"z":100},
 {"x":-188,"y":0,"z":-49},
 {"x":52,"y":0,"z":-182},
 {"x":185,"y":0,"z":-93},
 {"x":32,"y":18,"z":72},
 {"x":-71,"y":32,"z":122},
 {"x":-149,"y":-5,"z":68},
 {"x":-105,"y":-5,"z":72},
 {"x":-72,"y":-12,"z":87},
 {"x":154.6,"y":-20,"z":72},
 {"x":-83,"y":-29,"z":76},
 {"x":274,"y":110,"z":367},
 {"x":2,"y":165,"z":-32.74}
]
export const pavilions=[
 [-53,94,'千叶咖啡','CANOPY CAFÉ','cafe'],[47,45,'饮水亭','WATER BAR','cafe'],[-113,43,'公共卫生间','WC  •  ACCESSIBLE','wc'],[272,97,'花园驿站','GARDEN SERVICES','cafe'],
 [53,-27,'公共卫生间','WC  •  ACCESSIBLE','wc'],[-109,-87,'雨林书屋','PARK BOOKS','cafe'],[238,-106,'青禾食堂','FIELD KITCHEN','cafe'],[-245,190,'运动驿站','SPORTS HUB','wc'],
 [-256,-109,'托育中心','DAY CARE','school'],[-174,-258,'小学','PRIMARY SCHOOL','school'],[120,-242,'急救站','FIRST AID','school'],
 [254,255,'港务接待','FERRY OFFICE','school'],[-254,111,'邻里食堂','COMMUNITY CAFÉ','cafe'],[188,193,'公共卫生间','WC  •  ACCESSIBLE','wc'],
 [-109,239,'游客中心','VISITOR CENTRE','school'],[0,-248,'太阳能展示馆','SOLAR PAVILION','school'],[-260,-2,'海水净化站','WATER WORKS','school'],[268,-177,'资源回收站','RECYCLING','school']
]
