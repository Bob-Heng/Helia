// Bind the production stills, credits and site notes to the same file as the walkable model.
import {packageFile,projectFile} from '../paths.mjs'
import fs from 'node:fs'
import sharp from 'sharp'
import {moments} from '../src/cinema/moments.js'
import cut from '../content/cinema/edit.json' with {type:'json'}
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replaceAll('\r','').trim()
const safe=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rich=text=>safe(text)
  .replace(/\[([^\]]+)\]\((https:\/\/[^ )]+)\)/g,'<a target="_blank" rel="noopener noreferrer" href="$2">$1</a>')
  .replace(/\[([^\]]+)\]\((?:\.\/)?[^ )]+\)/g,'$1')
  .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
function prose(source){
 let html='',table=false
 for(let row of source.split('\n')){
  const v=row.trim()
  if(!v.startsWith('|')&&table){table=false;html+='</tbody></table>'}
  if(!v||v==='---')continue
  if(v.startsWith('|')){
   if(/^\|\s*-/.test(v))continue
   const cells=v.split('|').slice(1,-1).map(x=>rich(x.trim()))
   if(!table){
    html+='<table><thead><tr><th>'+cells.join('</th><th>')+'</th></tr></thead><tbody>'
    table=true
   }else html+='<tr><td>'+cells.join('</td><td>')+'</td></tr>'
  }else if(v.startsWith('### '))html+='<h4>'+rich(v.slice(4))+'</h4>'
  else if(v.startsWith('## '))html+='<h3>'+rich(v.slice(3))+'</h3>'
  else if(!v.startsWith('#'))html+='<p>'+rich(v)+'</p>'
 }
 if(table)html+='</tbody></table>'
 return html
}
const credit=read(projectFile('docs/intro/素材与致谢.md'))
 .replace(/规划参考与实景案例见.+?。/,'')
 .replace(/与 \[tools\/actors\/measure.+?。/,'。')
 .replace(/所用采样位置和版本.+?。/,'')
 .replace('另附的漫游演示使用独立合成配乐。','')
 .replace(/开发工具的版本见.+?。/,'')
 .replace(/漫游使用 Three\.js，见 .*?。/,'漫游使用 Three.js。')
const source=read(projectFile('docs/intro/城市研究与设计.md')).split('\n---')[0].split(/\n## \d\d　/)
const chapters=source.slice(1).map(v=>{
 const i=v.indexOf('\n')
 return {heading:v.slice(0,i).trim(),body:prose(v.slice(i)
  .replace(/可在\[导视图册\]\([^)]+\)里核对这几种尺度。/,'')
  .replaceAll('**转化到澄屿**','**沿街观察**'))}
})
const img=async (p,w,options={})=>{
 const data=await sharp(p).resize({width:w,withoutEnlargement:true,...options}).webp({quality:87}).toBuffer()
 return 'data:image/webp;base64,'+data.toString('base64')
}
export async function book(){
 const images={},portraits={}
 for(let [key] of moments)portraits[key]=await img(packageFile('content/cinema/街角',key+'.jpg'),544)
 const cover=await img(packageFile('content/cinema/海湾破晓.jpg'),1600)
 for(let s of cut){
  const file=packageFile('content/cinema/stills',s.key+'.jpg')
  const p=sharp(file)
  const {width:w,height:h}=await p.metadata()
  if(h!==891||w!==704)throw Error('Unexpected still geometry '+file)
  images[s.key]='data:image/webp;base64,'+(await p.extract({left:0,top:297,width:704,height:297}).resize(416).webp({quality:83}).toBuffer()).toString('base64')
 }
 const art="漫潮社的三联画和十二种小志封面通过内置图像生成工具为本项目创作。同一幅图会出现在书册、展架和作者桌上。角色服装、纸制品、摊位及表演动作在三维场景中单独制作。"
 const artNotes='<details><summary>插画制作　·　图像生成提示词</summary><h4>展览主画</h4><p>'+safe("原创太阳朋克海港漫画展的无字三联画。横向 3∶2，三幅等宽竖画各占精确三分之一，齐边满版，无边框、文字或标志。每幅中央都是一位全新设计的青年成年人，人物脸部在各自画幅正中偏上，半身近景。左幅，薄荷绿短发的女植物学家穿乳白风衣，手捧装着发光植物的玻璃瓶，水蓝色温室与白鹭。中幅，珊瑚红发的男乐手穿靛蓝夹克，戴复古耳机，在夕阳下的空中轨道旁回眸。右幅，银紫长发的女观星员穿星绣高领外套，手举黄铜星盘，背景是蓝紫夜海与鲸鱼星座。精美当代彩色漫画封面插画，透亮逆光，细腻线条，珠光丝网印刷质感。")+'</p><h4>独立出版物</h4><p>'+safe("制作一张可供3D场景印刷品用的无字插画图集。画布正方形，严格等宽的4列、等高的3行，恰好12幅完整独立的竖版海报，每幅占全图宽度1/4和高度1/3，齐边满版，不要任何白边、分隔条、格线、书本实体或阴影。图上不画任何文字、数字和标志。它们是不同摊主为同一海岛太阳朋克漫画节制作的原创小志封面，每张的构图和色调明显不同，独立作者精美手绘，有丝印和水彩质感，强烈的明暗构图，主体留在各自方格中间。按从左到右顺序。上排，深蓝海浪中的金色单桅帆船和月亮的木刻画；淡粉色春日高架列车驶过开花行道树的清新漫画；薄荷绿潜水机器海龟与珊瑚的童话插画；紫色天文台仰望银河的水粉。中排，柠檬黄柑橘枝上的白猫；朱红外套的青年成年女快递员骑自行车的复古招贴；青蓝雨巷霓虹映着透明雨伞的都市漫画；橙色大太阳下一群飞过海面的雪白海鸥的剪纸。下排，祖母绿温室中复古线描黑胶唱机与垂藤；海风中带护目镜的银发成年女飞行员侧面特写的蓝白漫画；亮橙短发的青年成年男甜品师和蛋糕的奶黄漫画；薄暮远处发光的鲸鱼气球漂过岛屿上空，薰衣草紫与金色。每张各自满版出血，严格对齐，恰好4列3行。")+'</p><h4>种子庭 · 八面图谱</h4><p>'+safe("原创植物图像档案，为一座海湾都市的社区种子图书馆设计的八幅植物标本水彩。只画插画图集，不画场景、书本、包装、框或投影。横向3比2画布，精确分成四个等宽列、两个等高行，共8格。每一格是竖幅，每一格底色统一为温暖的象牙白纤维纸，格间不能出现边线或边框，完全不要任何文字、符号、图例、数字、标号、水印。每株植物在它自己的一格内上下左右各留12%空白，完整不跨格。上排从左到右依次是带有精细卷须和嫩豌豆荚的白花豌豆枝、缀着橙红果实覆有星形萼片和羽状锯齿叶的樱桃番茄枝、浓绿色皱叶配鲜红叶柄的红梗甜菜、结着嫩紫长茄和紫花的茄子。下排从左到右依次是紫苏的暗紫锯齿叶和淡紫花穗、沉甸甸的金黄稻穗与细长青叶、开着亮黄色花的西葫芦和一颗深绿色小瓜、带白花与红果三片复叶的草莓。十九世纪自然博物学铜版画的精细排线和透明水彩套色，准确的植物形态，生动优雅，细节丰富，每格只展示一枝代表性姿态的小型植物，叶脉、种子和根须都清晰，留白足够。")+'</p></details>'
 const attribution=prose(credit).replace('<p>'+art+'</p>','<p>'+art+'</p>'+artNotes)+'<details><summary>Three.js　·　MIT License</summary><pre>'+safe(read(projectFile('node_modules/three/LICENSE')))+'</pre></details>'
 return {images,portraits,cover,attribution,chapters}
}
