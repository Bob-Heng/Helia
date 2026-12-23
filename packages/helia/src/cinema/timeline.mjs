// Shared index for the film, optional labels and nearby first-person arrivals.
export const lines=[
 ['中央岛 · 海湾破晓','Central Island, sunrise'],
 ['西埠 · 港边花圃','West Quay, the waterside garden'],
 ['中央岛 · 日轮塔','Central Island, the Sun Gate'],
 ['中央岛 · 虹桥水庭','Central Island, the water court'],
 ['中央岛 · 海环线','Central Island, the elevated loop'],
 ['北岸 · 商务区','North Shore, the business quarter'],
 ['北岸 · 星弦快线','North Shore, the cross-bay express'],
 ['北岸 · 光穹枢纽','North Shore, the railway concourse'],
 ['东洲 · 燕翼长廊','Eastbank, the exhibition promenade'],
 ['东洲 · 会展滨水','Eastbank, the expo waterfront'],
 ['中央岛 · 钟楼百货街','Central Island, Clock Tower Street'],
 ['中央岛 · 榕屿里','Central Island, Banyan Walk'],
 ['中央岛 · 西庭光廊','Central Island, the sunken garden'],
 ['千叶市集站 · 潮汐线','Canopy Market Station, Tide Line'],
 ['瑞湾中心 · 琥珀环庭','Amber Court, the lower galleries'],
 ['瑞湾中心 · 空中艺廊','Amber Court, the upper galleries'],
 ['中央岛 · 望海住区','Central Island, the waterfront neighbourhood'],
 ['西埠 · 港口长堤','West Quay, the warehouse promenade'],
 ['西埠 · 南船坞','West Quay, South Dock'],
 ['芦湾 · 潮间湿地','Reed Bay, the tidal marsh'],
 ['芦湾 · 望东洲','Reed Bay, looking toward Eastbank'],
 ['中央岛 · 日轮夕照','Central Island, the last sunlight'],
 ['中央岛 · 蓝调时刻','Central Island, the blue hour'],
 ['东洲 · 泊月灯街','Eastbank, Lantern Street'],
 ['澄屿 · 万家灯火','Helia at night']
]
export const chapters=[[0,'日轮初升'],[5,'北岸与东洲'],[10,'街角和地下'],[14,'琥珀环庭'],[17,'旧船坞与芦湾'],[21,'华灯初上']]

const nearby=[15,32,16,0,9,45,40,39,46,52,17,18,10,14,25,23,60,32,34,53,57,1,15,49,15]
export function timeline(list){
 let time=0
 return list.map((s,i)=>{
  const [cn,en]=lines[i],d=s.frames/24,begin=time
  time+=d
  let light=['blue','night'].includes(s.mood)?2:s.mood==='sunset'?1:0
  let group=chapters.reduce((k,[j],h)=>j<=i?h:k,0)
  return {id:s.key,cn,en,start:begin,end:time,visit:nearby[i]+1,light,group}
 })
}
