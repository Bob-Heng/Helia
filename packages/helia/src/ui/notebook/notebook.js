import {views} from '../../cinema/bookmarks.js'
import {moments} from '../../cinema/moments.js'
import {chapters} from '../../cinema/timeline.mjs'
import {remarks} from './pictureNotes.js'
import {atlasPanel} from './wayfinderRoom.js'
const data=__CITY_BOOK__
const $=v=>document.getElementById(v)
const all=s=>Array.from(document.querySelectorAll('#notebook '+s))
const two=n=>String(n).padStart(2,'0')
function intoView(box,item){
 const top=item.getBoundingClientRect().top-box.getBoundingClientRect().top
 if(top<0)box.scrollTop+=top-8
 else if(top+item.offsetHeight>box.clientHeight)box.scrollTop+=top+item.offsetHeight-box.clientHeight+8
}
const arrow='<span aria-hidden="true">↗</span>'
function gallery(go){
 const still=$('filmStill'),choices=$('filmChapters'),list=$('filmList')
 let active=-1
 for(const [i,[first,name]] of chapters.entries())choices.add(new Option(two(i+1)+'　'+name,String(first)))
 const buttons=views.map((view,i)=>{
  const b=document.createElement('button')
  const [place,label]=view.cn.split(' · ')
  const image=data.images[view.id]||data.cover
  b.innerHTML='<span>'+view.id+'</span><img width="76" height="33" loading="lazy" alt="" src="'+image+'"><strong>'+label+'<small>'+place+'</small></strong>'
  b.onclick=()=>select(i)
  list.appendChild(b)
  return b
 })
 function select(index){
  const i=Math.max(0,Math.min(index,views.length-1))
  if(i===active)return
  if(active>=0)buttons[active].setAttribute('aria-pressed','false')
  active=i
  const view=views[i]
  buttons[i].setAttribute('aria-pressed','true')
  choices.value=String(chapters[view.group][0])
  $('filmIndex').textContent=view.id+' / '+views.length
  $('filmLocation').textContent=view.cn
  $('shotNote').textContent=remarks[i]
  still.alt=view.cn
  still.src=i===0?data.cover:data.images[view.id]||data.cover
  $('joinCar').hidden=view.id!=='14'
  const person=moments.find(m=>m[3]===i+1)
  $('joinStreet').hidden=!person||view.id==='14'
  $('joinStreet').onclick=person?()=>go({moment:person[0]}):null
  if(matchMedia('(max-width:820px)').matches)$('notebook').scrollTop=0
  intoView(list,buttons[i])
 }
 choices.onchange=()=>select(+choices.value)
 $('prevFrame').onclick=()=>select(active-1)
 $('nextFrame').onclick=()=>select(active+1)
 $('joinFilm').onclick=()=>go({shot:active+1,frame:0})
 $('joinCar').onclick=()=>go({shot:active+1,frame:0,car:'M1'})
 select(0)
 return {
  key(e){
   if(e.target.tagName==='SELECT')return
   if(e.code==='Comma'||e.code==='Period'){
    e.preventDefault()
    select(active+(e.code==='Comma'?-1:1))
   }
  },
  reveal(){requestAnimationFrame(()=>intoView(list,buttons[active]))}
 }
}

function people(go){
 const list=$('personList')
 if(list.children.length)return
 for(let [key,name,place,shot] of moments){
  const b=document.createElement('button')
  b.innerHTML='<img loading="lazy" src="'+data.portraits[key]+'" alt=""><strong>'+name+'</strong><small>'+place+'</small><span>'+two(shot)+' '+arrow+'</span>'
  b.onclick=()=>go({moment:key})
  list.append(b)
 }
}
function notes(go){
 const panel=$('readNote'),nav=$('noteIndex')
 const groups=[...data.chapters,{heading:'制作与致谢',body:data.attribution}]
 const feature=[13,11,4,18,14]
 let active=-1
 function read(i){
  if(active===i)return
  const item=groups[i]
  for(let [j,b] of [...nav.children].entries())b.setAttribute('aria-pressed',String(i===j))
  panel.innerHTML='<h3 class="essayTitle">'+item.heading+'</h3>'+item.body
  if(i<feature.length){
   const n=feature[i],v=views[n-1],b=document.createElement('button')
   b.className='essayPhoto'
   b.innerHTML='<img src="'+(data.images[v.id]||data.cover)+'" alt=""><strong>走进'+v.cn.split(' · ')[1]+arrow+'</strong>'
   b.onclick=()=>go({shot:n,frame:Math.round((v.end-v.start)*24*.462)})
   panel.children[0].after(b)
  }
  $('notebook').scrollTop=panel.scrollTop=0
  active=i
 }
 for(let [i,g] of groups.entries()){
  const b=document.createElement('button')
  b.innerHTML='<small>'+two(i+1)+'</small>'+g.heading
  b.onclick=()=>read(i);nav.appendChild(b)
 }
 return ()=>{if(active<0)read(0)}
}

export function notebook(w,dialog,go,openRoad){
 const room=$('notebook'),scenes=gallery(go),atlas=atlasPanel(w,go,openRoad),essays=notes(go)
 const sections=all('[data-spread]'),tabs=all('[data-page]')
 const pages={cinema:scenes.reveal,people:()=>people(go),signs:atlas.reveal,notes:essays}
 let current='cinema'
 function spread(page){
  if(!Object.hasOwn(pages,page))page='cinema'
  current=page
  if(page!=='signs')atlas.clear()
  for(let el of tabs)el.setAttribute('aria-pressed',String(el.dataset.page===page))
  for(let el of sections)el.hidden=el.dataset.spread!==page
  room.scrollTop=0
  pages[page]()
 }
 for(let b of tabs)b.onclick=()=>spread(b.dataset.page)
 return {
  show(page=current){dialog('notebook');spread(page)},
  key(e){
   if(current==='cinema')scenes.key(e)
   if(e.code==='Tab'){
    const focusable=all('button,select,a,video,summary').filter(v=>v.getClientRects().length&&!v.disabled&&v.tabIndex>=0)
    const point=focusable.indexOf(document.activeElement)
    if(e.shiftKey&&point<=0){e.preventDefault();focusable.at(-1)?.focus()}
    else if(!e.shiftKey&&point===focusable.length-1){e.preventDefault();focusable[0]?.focus()}
   }
  },
  leave(){atlas.clear()}
 }
}
