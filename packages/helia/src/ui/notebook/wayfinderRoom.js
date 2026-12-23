import {deckBrowser} from '../map/stationChart.js'
import {stationPlans} from '../../transport/rail/stationMap.js'
import {directory} from '../signage/lettering.js'
import {metroNames,metroIds,places} from '../../world/layout/destinations.js'
import {axisM} from '../../world/layout/delta.js'
import {lineDiagram,panelFace} from '../signage/wayfinding.js'
import {posterFace} from '../signage/ridePosters.js'

const $=id=>document.getElementById(id)
const more='<i aria-hidden="true">↗</i>'
function box(parent,cls=''){
 const el=document.createElement('div');el.className=cls
 parent.append(el);return el
}
function paper(el,label,x=1536,y=384){
 const page=document.createElement('canvas')
 page.width=x;page.height=y;page.role='img'
 page.setAttribute('aria-label',label)
 el.append(page)
 return page.getContext('2d')
}
function sign(el,p){
 if(!p)return
 const {data,aspect}=p,h=Math.round(1536/aspect)
 const c=paper(el,[data.code,data.station,data.title,data.sub].filter(Boolean).join(' '),1536,h)
 c.scale(3,h/128);panelFace(c,data,aspect)
}
function item(el,str,act){
 const b=document.createElement('button')
 b.innerHTML=str+more;b.onclick=act;el.append(b)
}
function stationSection(root,k,go,w){
 const m=stationPlans[k],outer=m.outer,t=metroNames[k]
 const panel=box(root,'sectionPlate')
 const choices=box(panel,'entranceRow')
 const desc=box(panel,'levelPath')
 const controls=box(panel,'levelShortcuts')
 const board=box(desc,'stationSvg')
 const mid=outer?'换乘通道':'地下商街'
 board.innerHTML='<svg viewBox="0 0 620 206" focusable="false" role="img" aria-label="'+t+'站步行剖面，含楼梯、扶梯、直梯">'+
  '<g fill="none" stroke-linecap="round"><path d="M58 24H561 M58 63H561 M58 132H561 M58 182H561" stroke="#cbd4ca" stroke-width="1.3"/>'+
  '<path d="M358 24H309L268 63H208L139 132H224L278 182H390" stroke="#126f65" stroke-width="4"/>'+
  '<path d="M407 23V182" stroke="#7b8c80" stroke-width="3"/>'+
  '<path d="M407 24v158" stroke-dasharray="2 7" stroke-width="2" stroke="#f6f2dc"/>'+
  (outer?'':'<path d="M232 98H407" stroke-width="14" stroke="#dcd9cb"/>')+
  '<path d="M99 182H230 M442 182H545" stroke="#cf915a" stroke-width="5"/>'+
  '<path d="M297 132H344 M425 132H471" stroke="#7d9589" stroke-width="3"/></g>'+
  '<g fill="#fffff5" stroke="#126f65" stroke-width="2.5">'+[[358,24],[268,63],[208,63],[139,132],[224,132],[278,182],[390,182]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>').join('')+'</g>'+
  '<g fill="#265348" font-size="16" font-family="Microsoft YaHei, sans-serif"><g font-weight="600" font-family="Consolas,monospace">'+['G','M','B2','B3'].map((item,i)=>'<text x="11" y="'+[30,69,138,188][i]+'">'+item+'</text>').join('')+'</g>'+
  '<text x="72" y="18">街道入口</text><text x="72" y="56">'+mid+'</text><text x="71" y="126">站厅</text><text x="291" y="173">岛式站台</text>'+
  '<text x="436" y="17">直梯</text><text x="290" y="56">楼梯 · 扶梯</text><text x="300" y="126">闸机</text>'+
  (outer?'':'<text x="242" y="104" fill="#625f51">B1　地下车库</text>')+
  '<g text-anchor="end" font-size="15" fill="#536e63"><text x="610" y="30">0 m</text><text x="610" y="69">−5 m</text><text x="610" y="138">−18.4 m</text><text x="610" y="188">−29 m</text></g></g></svg>'
 const title=box(choices,'routeCaption');title.textContent='从街上进站'
 let gate=m.portals[0].key,setEntrance
 const details=document.createElement('details'),titlePlan=document.createElement('summary')
 titlePlan.textContent='按层查看进站路线';details.className='stationSheets';details.append(titlePlan);panel.append(details)
 details.ontoggle=()=>{if(details.open&&!setEntrance)setEntrance=deckBrowser(box(details,'sheetBox'),w,m,'H',gate)}
 for(let {key,title} of m.portals){
  const btn=document.createElement('button')
  btn.textContent=key+' 口 · '+title
  btn.dataset.mouth=key;choices.append(btn)
  btn.setAttribute('aria-pressed',String(key===gate))
  btn.onclick=()=>{
   gate=key;setEntrance?.(gate)
   for(let q of choices.querySelectorAll('button'))q.setAttribute('aria-pressed',String(q===btn))
  }
 }
 for(let [deck,label] of [['G','入口'],['M',mid],['H','站厅'],['P','站台']]){
  const btn=document.createElement('button');btn.dataset.walkLevel=deck
  btn.innerHTML=label+more
  btn.onclick=()=>go(deck==='P'?{visit:metroIds[k]+1}:{station:k+1,entrance:gate,deck})
  controls.append(btn)
 }
}
export function atlasPanel(w,go,openRoad){
 const main=$('atlasDetail'),where=$('atlasPlace'),walk=$('toMarker'),road=$('alsoRoad')
 const tabs=[...document.querySelectorAll('#notebook [data-section]')]
 const pages={line:metroNames.map((n,i)=>'M1 · 0'+(i+1)+'　'+n),district:w.directories.map(q=>q.name),stop:w.ridePosters.map(q=>q.code+'　'+q.name)}
 const last={line:2,district:0,stop:0}
 const end=(text,f)=>{walk.innerHTML=text+more;walk.onclick=f}
 function station(k){
  const near=w.guides.filter(q=>q.data.code==='M1'&&q.y< -24&&Math.abs(q.x-axisM[k])<22)
  sign(box(main,'herePlate'),near.find(q=>q.data.tone==='chalk'&&q.data.station))
  const row=box(main,'whereTrains')
  for(let [face,side] of [['N',-1],['S',1]]){
   const group=box(row,'towardPlate')
   const endOfLine=k+side<0||k+side>=metroNames.length
   const text=box(group,'platformLabel')
   text.textContent=(side<0?'北侧站台':'南侧站台')+'　·　'+(endOfLine?'到站下客':side<0?'西行':'东行')
   sign(group,near.find(q=>Math.abs(q.y+25.86)<.01&&(q.z-72)*side>0))
   const rail=box(group,'railTouch')
   const c=paper(rail,metroNames[k]+'站 · '+(side<0?'西行':'东行'))
   c.scale(3,3);lineDiagram(c,'@M'+k+face)
   for(let j=0;j<metroNames.length;j++){
    const i=side<0?j:5-j
    if((i-k)*side<=0)continue
    const b=document.createElement('button')
    b.style.left=(4+j*84)/512*100+'%'
    b.title='从'+metroNames[k]+'乘车到'+metroNames[i]+' · '+Math.abs(i-k)+'站'
    b.setAttribute('aria-label',b.title)
    b.dataset.alight=i+1
    b.onclick=()=>go({platform:k+1,alight:i+1})
    rail.append(b)
   }
  }
  const tip=box(main,'railTip')
  tip.textContent='站台门与车门同时打开后，直接走进车厢。按 E 坐下或起身，到站后步行下车。也可点图上绿色区段的站名，直接开始乘车。'
  stationSection(main,k,go,w)
  end('前往'+metroNames[k]+'站台',()=>go({visit:metroIds[k]+1}))
 }
 function district(k){
  const q=w.directories[k],row=box(main,'districtGrid'),plates=box(row,'bookPair')
  for(let face of ['f','r']){
   const c=paper(plates,q.name+'街区图'+(face==='f'?'正面':'背面'),512,2048)
   c.scale(4,4);c.rotate(-Math.PI/2);c.translate(-512,0)
   directory(c,'^D'+k+face,w)
  }
  const list=box(row,'atlasList')
  list.innerHTML='<h3>步行可达</h3>'
  for(let id of q.ids)item(list,'<b>'+String(id+1).padStart(2,'0')+'</b>'+places[id].name,()=>go({visit:id+1}))
  end('走到街区图前',()=>go({directory:k+1}))
 }
 function stop(k){
  const info=w.ridePosters[k]
  const row=box(main,'stopGrid')
  const c=paper(row,info.zone+' · '+info.name+'接驳站',1536,768)
  c.scale(3,3);posterFace(c,0,info)
  const group=box(row,'atlasList')
  group.innerHTML='<h3>从本站出发</h3>'
  for(let [id,title,,park] of info.routes){
   item(group,'<b>'+id+'</b>'+title+(park?' · P':''),()=>openRoad(info.code,id))
  }
  item(group,'<b>EV</b>取车自驾',()=>go({drive:info.code}))
  end('前往'+info.name,()=>go({stop:info.code}))
  road.hidden=false;road.onclick=()=>openRoad(info.code,'C2')
 }
 const draw={line:station,district,stop}
 let current='line',ready=false
 function recycle(){
  for(let page of main.querySelectorAll('canvas')){page.width=page.height=1}
  main.replaceChildren()
 }
 function display(){
  last[current]=+where.value
  recycle()
  road.hidden=true
  draw[current](last[current])
 }
 function choose(tag){
  current=tag
  for(let b of tabs)b.setAttribute('aria-pressed',String(b.dataset.section===tag))
  where.replaceChildren()
  pages[tag].forEach((name,i)=>where.add(new Option(name,i)))
  where.value=last[tag]
  display();ready=true
 }
 for(let b of tabs)b.onclick=()=>choose(b.dataset.section)
 where.onchange=display
 return {
  reveal(){if(!ready)choose(current)},
  clear(){recycle();ready=false}
 }
}
