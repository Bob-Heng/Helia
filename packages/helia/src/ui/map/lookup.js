// The numbered sights are stable film and street sign references. The
// additional addresses are searchable without crowding the default map.
import {stationPose,stationPlans} from '../../transport/rail/stationMap.js'
import {nodes,service,pavilions} from '../../world/layout/plan.js'
import {garageEntry} from '../../transport/roads/interchange.js'
import {parkingName,zoneOf} from '../../transport/roads/roadKey.js'
import {moments} from '../../cinema/moments.js'
import {places,areas,metroIds,sector} from '../../world/layout/destinations.js'
const clean=text=>String(text).normalize('NFKC').toLowerCase().replace(/[\s·_・.\-／/]/g,'')
const words=[
 ['',''],['水庭东岸','饮用水 喝水 补水 饮水台 drink drinking water'],
 ['西庭南侧','洗手间 厕所 卫生间 公厕 无障碍 toilet bathroom restrooms'],
 ['望海住区','问询 游客咨询 服务台 信息 遮阳'],
 ['日轮广场','洗手间 厕所 卫生间 公厕 无障碍 toilet bathroom restrooms'],
 ['云帆西侧','读书 书店 咖啡 书屋'],['东岸农场','午餐 快餐 吃饭 餐饮'],
 ['体育馆前','洗手间 厕所 卫生间 公厕 无障碍 toilet 运动服务'],
 ['青圃住区','育儿 幼托 托儿所 daycare'],['北汀学苑','教育 学校 school'],
 ['新芽北侧','医疗 急救 医务室 first aid'],
 ['海风客运港','渡轮 港务 码头 船票 乘船'],
 ['西湾社区','午餐 快餐 吃饭 餐饮'],['临港公馆','洗手间 厕所 卫生间 公厕 无障碍 toilet bathroom restrooms'],
 ['镜湾旅居','问询 游客咨询 服务台 信息 旅游 information'],
 ['北汀东侧','太阳能 电力 能源 光伏 solar'],['西湾北侧','海水 净水 供水 waterworks'],['东岸工坊','回收 环保 再生利用 reuse']
]
// Each entry opens on a walkable surface and sets the neighbourhood clock.
// These sights keep their own key and never consume a street address number.
const storyHints={
 porter:['行李箱 旅客 车站','一位旅客拉着绿色行李箱去找车厢。'],
 hall:['站厅 大钟 翻页牌','大钟下，两名旅客朝相反的方向匆匆走过。'],
 maple:['材料 展台 木纹 指尖','靠近样台，看看两位客人相中了哪一块木料。'],
 cup:['喝咖啡 杯子 喝一口','展馆里，一位访客边走边喝咖啡。'],
 chime:['橱窗 钟声 点心铺','百货钟声响起时，看看点心铺橱窗前的客人。'],
 fan:['折扇 竹扇 纸扇','抬起扇面时，可以看到日轮的图案。'],
 well:['天井 光廊 天光','步道从花园下方穿过，天光一直落到地下街。'],
 watch:['看表 手表 候车 地铁','站台上有人低头看表。抬头时，列车正好进站。'],
 stairs:['楼梯 台阶 上楼 下楼','顺着琥珀环庭的楼梯看过去，有两位客人正要擦肩。'],
 harbour:['海港 聊天 散步','两个人并肩往码头走，边走边聊。'],
 talk:['交谈 夜市 聊天','灯街拐角，橱窗边的两个人正在聊天。'],
 lens:['摄影机 拍摄 摩天轮 相机','留意他的镜头。小摩天轮正在橱窗里转动。']
}
export function addressBook(walker){
 const all=places.slice(),additional=[]
 function add(p){
  if(!p)return
  p.area=1;p.tab=0;p.tag='G';p.i=all.length;p.address=true
  all.push(p);additional.push(p)
 }
 for(const n of nodes){
  const q=walker.free(n.x+7.79,n.z+.76,0,11)
  if(!q)continue
  const floors=walker.world.lifts.find(l=>l.id===n.code)?.levels||service(n)
  add({x:q.x,y:q.y,z:q.z,tx:n.x,ty:4.7,tz:n.z,name:n.name+(n.id===15?' · 前庭':' · 入口'),badge:n.code,node:n.code,
   desc:n.use+'。'+(floors.length>1?'电梯可达标高 '+floors.join(' / ')+' 米。':'此处仅有地面层。'),
   keywords:[n.code+'塔厅',n.en,n.use,'楼栋地址'].join(' ')})
 }
 for(let i=1;i<pavilions.length;i++){
  const [tx,tz,s,en,kind]=pavilions[i],r=kind==='school'?9:kind==='cafe'?5.16:4.7
  const [area,other]=words[i]
  let best=null,merit=1e9
  // Prefer a clear cardinal approach so one of the physical signs is readable.
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
   const x=tx+(r+4.23)*dx,z=tz+(r+4.23)*dz,p=walker.free(x,z,0,3.76)
   if(!p)continue
   const score=Math.hypot(p.x-x,p.z-z)+Math.hypot(p.x,p.z)*1e-4
   if(score<merit){best=p;merit=score}
  }
  if(!best)continue
  let wc=kind==='wc',name=i===7?'运动驿站 · 卫生间':wc?'卫生间 · '+area:s
  const badge=wc?'WC':i===1?'水':i===10?'＋':[3,11,14].includes(i)?'i':i===5?'书':kind==='cafe'?'食':'G'
  add({x:best.x,y:best.y,z:best.z,tx,ty:kind==='school'?4.3:2.33,tz,name,badge,
   keywords:[area,other,s,en,wc?'公共卫生间 厕所 WC':'','公共服务 公共设施'].join(' '),
   desc:area+'的'+s+'。'+(wc?'可在檐下辨认洗手间标志，落点位于入口外。':kind==='cafe'?'沿檐口可绕到另一侧的座席。':'落点位于入口外，可沿步道回到公园。')})
 }
 if(walker.world.visitor)for(let station of stationPlans){
  let k=station.k,name=walker.world.metro.stops[k].name
  for(let {key,title} of station.portals)for(let deck of ['G','H']){
   const base=stationPose(k,key,deck),street=deck==='G'
   const entrance=key+'口',label=street?entrance:'站厅 · '+entrance
   const p={...base,address:true,area:sector(base.x,base.z),tab:street?0:3,badge:key,i:all.length,name:name+'站 · '+label,
    keywords:[name+'站'+label,'入口 进站 地铁站 扶梯 楼梯 换乘 M1',title].join(' '),
    desc:street?'沿楼梯或右侧扶梯下行，经过'+(station.outer?'换乘通道':'地下商街')+'后再下到站厅。':'经过感应闸机，找到标有 B3 的楼扶梯。站台南侧列车东行，北侧西行。'}
   all.push(p);additional.push(p)
  }
 }
 let sNorth
 if(walker.world.highRails){
  sNorth={x:69.636,z:-122.517,y:32,tx:70.763,ty:33.61,tz:-129,tab:3,area:1,name:'海环线北站',
   address:true,badge:'S · 02',i:all.length,keywords:'海环北站 观光列车 高架 空中 轨道交通 Solar Loop North',
   desc:'在黄线后等车门和站台门一起打开，走进去即可搭乘海环线。沿西侧水岸绕行至南站，也能留在车内继续环岛。'}
  all.push(sNorth);additional.push(sNorth)
 }
 if(walker.world.motorPool)for(let {p,site:s} of walker.world.motorPool.stands){
  const base=s.street?{x:s.x,y:0,z:s.z}:{x:s.x-.891,y:-12,z:p.z+3.12*Math.sign(s.z)}
  const place={...base,tx:p.x,ty:base.y+1.19,tz:p.z,name:s.name+' · '+(s.street?'接驳站':'车库')+'自驾点',tab:4,area:sector(p.x,p.z),
   badge:s.street?s.code:zoneOf(s),i:all.length,address:true,ev:s.code,keywords:['自驾 取车 汽车 驾驶 停车 岛行 共享汽车 EV Car share',s.street?'':parkingName(s)+'车库 '+zoneOf(s)+'车库',s.code,s.en].join(' '),
   desc:'靠近岛行共享车，按 E 开门上车。按 V 设目的地，按 R 可辅助转向。'+(s.street?'从左侧汇入街道。':'沿地面箭头驶入车库出口。')}
  all.push(place);additional.push(place)
 }
 if(walker.world.lifts.some(l=>l.id==='E2')){
  all.push({x:151.613,y:-5,z:65.67,tx:152.815,ty:-3.02,tz:62.042,name:'东庭观览梯',tab:2,area:1,address:true,badge:'E2',i:all.length,
   keywords:'隧道观览廊 E2 东庭 电梯 B2 会展东路 双层路网',
   desc:'从东庭乘电梯下到 B2 层。透过玻璃观察南行车流，或到南侧的动态交通图前看换层匝道。'})
  additional.push(all.at(-1))
 }
 const upperDoors=[]
 for(const q of walker.world.access?.upper||[]){
  if(q.end!==0)continue
  const x=q.ex+q.dx*6.889,z=q.ez+q.dz*6.889
  const p=walker.free(x,z,0,4.7)
  if(!p)continue
  const place={x:p.x,y:0,z:p.z,tx:q.ex,ty:2.149,tz:q.ez,name:q.name+' · '+q.key,tab:3,area:sector(q.ex,q.ez),i:all.length,address:true,
   badge:q.line,keywords:q.line+' 入口 进站 扶梯 楼梯 出入口 '+(q.line==='N2'?'星弦快线':'海环线'),
   desc:q.line==='N2'?'从广场走上右侧扶梯或中央的楼梯，抵达 10.2 米站台。沿站台找到黄线，等车门开启。':'上行至 18 米云径，沿站台导视换乘上层扶梯。沿途也可以走楼梯。'}
  all.push(place);additional.push(place);upperDoors.push(place)
 }
 const stories=moments.map(([moment,name,where,shot,,,light,[x,y,z,tx,ty,tz]])=>{
  const [keywords,line]=storyHints[moment]
  const p={moment,name,where,x,y,z,tx,ty,tz,keywords,light,shot,area:sector(x,z),address:true,
   tab:y===-29?3:y>0?1:y<0?2:0,badge:'映',i:all.length,desc:where+'。'+line}
  all.push(p)
  return p
 })
 if(walker.world.access?.shops){
  function door(code,name,keywords,desc,y,x,z,tx,tz,ty=y+2.117){
   const a=walker.free(x,z,y,2.1)
   if(!a||a.y!==y)return
   const p={x:a.x,y,z:a.z,tx,ty,tz,name,badge:y===-12&&/^[ABCD]\d$/.test(code)?code[0]+'区':code,area:1,address:true,tab:y<0?2:0,i:all.length,keywords,desc}
   all.push(p);additional.push(p)
  }
  for(let [x,z,tx,tz,b,name] of [[-96.52,-56.57,-108.42,-56.57,'B2','云帆中心车库 · 折光湾'],[-96.52,56.57,-116.54,56.57,'C2','千叶市集车库 · 折光湾'],[240.48,56.57,246.48,56.57,'C4','望海住区车库 · 漫潮社']]){
   door(b,name,'车库 连接厅 步梯 商场 停车 P1 直达','沿车位间的横向步道穿过门厅，在尽头转弯上楼即可进商场。',-12,x,z,tx,tz)
  }
  for(let q of walker.world.access.shops){
   if(q.key==='首层门廊'){
    door(q.code,q.name+' · 地下一层',q.code+' 地下商街 商业层 商场 商业街 楼梯 扶梯 1楼',
     '中央步梯两侧各有一条自动扶梯。面对梯口，右侧上行至首层，左侧为下行抵达。沿圆厅走到楼芯可乘电梯。',-5,q.ex+q.dx*2.303,q.ez+q.dz*2.303,q.x,q.z,-.231)
   }else if(q.key==='车库门厅'){
    door(q.code,q.name+' · 车库步梯',q.code+' 停车场 车库 P1 地下商场 门厅 楼梯 步行入口',
     '沿保护柱之间的步行口上楼，出门厅就是地下商街。'+(q.code==='B3'?'车库东侧另有琥珀环庭入口，连接食集、展厅和三层停车场。':'也可以返回车库中央乘电梯。'),-12,q.ex+q.dx*7.732,q.ez+q.dz*7.732,q.ex,q.ez,-9.522)
   }
  }
  for(let i of [0,1]){
   const y=-12-i*4.5
   door('AM',i?'珀光展厅 · P2 入口':'地下食集 · P1 入口','琥珀环庭 商场 地下商业 停车场 车库 楼梯 潮汐车库',
    '跨过车库和环庭间的半层高差，进入'+(i?'展厅':'食集')+'。继续穿过环形走廊，可从铜叶装置西侧的楼梯逐层上行。',y,103.2,-73.371,103.2,-83.123,y+3.695)
  }
  door('G','旧机务段','IE机务段 旧机务段 给水塔 铁路 机修街 修理商店 造物工场',
   '红砖长厂房的街边是修理铺和露天茶座。沿嵌在路面里的双轨向西，能看见老给水塔。',0,-180.151,-110.74,-182.077,-127.653,5.836)
  door('G','轮机工场','南厂飞轮 轮机厂 造物工场 机修街 学苑巷 回风',
   '沿拱窗下的店铺向东，旧飞轮在花园口袋广场上慢慢转动。从旁边的窄巷可以走到共耕园。',0,-130.12,-136.8,-122.038,-146.062,6.387)
  door('G','机车转盘','造物工场 旧机务段 机车转台 机修街 日影广场',
   '沿木桥面走到圆心，脚下就是旧转盘的轴承。南边的木座沿着环轨弯曲，前方树荫里可以休息。',0,-177.643,-111.098,-182.821,-103.664,1.1)
  door('G','南厂飞轮','回风 雕塑 轮机工场 机修街 造物工场',
   '三角轴架里的一圈叶片会随风转动。它借用了老轮机的形状。往北走是共耕园，向南去北仓。',0,-93.751,-155.889,-97.03,-162.44,2.213)
  door('G','北仓','造物工场 机修街 仓库 榕荫道',
   '沿钢斜撑下的橱窗往前，在街口向南转过砖墙，顺着前埕走就到雨林书屋。沿东侧的林荫道可以去云帆中心。',0,-112.156,-144.611,-120.02,-134.323,5.213)
  door('G','美术工场','造物工场 艺仓 工作室 机修街 云帆步道 画室',
   '沿花店和咖啡馆的白色遮阳片向南，绕画室走一圈。向北过轨道，可以沿艺仓步道去光谱研究院。',0,-34.86,-137.88,-42.49,-128.999,6.194)
  door('G','机修街西口','机修街 机务段 门架 铁路公园 造物工场',
   '穿过绿色门架，沿双轨一直往东。左手是车床和模型店，右手能走上转盘。',0,-222.928,-107.498,-207.639,-107.831,3.671)
  door('G','机务段沙盘','微缩 电车 机车 火车 模型商店 机务段 模型火车 FORM LAB',
   '两节小电车绕着厂房和水塔行驶。隔壁橱窗的小飞轮，在轮机工场东边能找到原型。',0,-194.832,-121.024,-194.47,-122.924,1.459)
  const sky={x:-116.51,y:71,z:-188.985,tx:-149.56,ty:3.053,tz:-135.41,tab:1,area:1,tag:'AIR',address:true,badge:'空',
   name:'工场俯瞰',keywords:'造物工场 旧机务段 轮机工场 空中 鸟瞰 屋顶 机修街',i:all.length,
   desc:'从共耕园一侧俯看老厂。给水塔旁是机务段的锯齿顶，拱形天窗下是轮机工场。按 F 落地。'}
  all.push(sky);additional.push(sky)
 }
 // A parking-zone query puts drivable destinations in driveway order.
 const driveway=new Map((walker.world.network?.parking||[]).map(p=>[p.code,garageEntry(p).u]))
 const index=all.map(p=>[p.name,p.badge||'',p.keywords||'',p.desc,areas[p.area][1]].map(clean))
 function find(text){
  const query=clean(text).replace(/^#|^第|号$/g,'')
  if(!query)return []
  if(/^\d{1,2}$/.test(query))return places[+query-1]?[places[+query-1]]:[]
  // Station order runs west to east, even when viewed from the opposite platform.
  if(query==='m1'||query==='潮汐线')return metroIds.map(i=>places[i])
  if(sNorth&&(query==='s'||query==='海环线'||query==='海环'))return [places[9],sNorth,...upperDoors.filter(q=>q.badge==='S')]
  if(query==='n2'||query==='星弦快线')return [places[31],places[40],...upperDoors.filter(q=>q.badge==='N2')]
  if(['街角','街角人物','人物','inpassing'].includes(query))return stories.slice()
  const zone=/^[abcd]区(?:停车场|车库)?$/.test(query)
  const candidates=[]
  for(const p of all){
   const [name,number,alias,desc,region]=index[p.i]
   let score=name===query?-1:number===query?0:name.startsWith(query)?1:name.includes(query)?2:number.includes(query)?3:alias.includes(query)?4:region===query?5:desc.includes(query)?6:8
   if(zone&&driveway.has(p.ev)&&p.ev[0].toLowerCase()===query[0]){
    candidates.push({p,score:-2,near:driveway.get(p.ev)})
    continue
   }
   if(score>6||p.moment&&(score===5||score===6))continue
   const near=Math.hypot(walker.p.x-p.x,walker.p.z-p.z)
   candidates.push({p,near,score})
  }
  return candidates.sort((a,b)=>a.score-b.score||a.near-b.near||a.p.i-b.p.i).map(v=>v.p)
 }
 return {all,find,additional,stories}
}
