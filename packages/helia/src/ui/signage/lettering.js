import {posterFace} from './ridePosters.js'
import {localPlan} from '../map/guide.js'
import {places} from '../../world/layout/destinations.js'
import {inCarLine,panelFace,lineDiagram,bannerFace,departureFace} from './wayfinding.js'
import * as T from 'three'
import {tau,pi,sin,cos,atlasColumns,atlasBands,cellAt} from '../../core/geo.js'
const gothic='"Microsoft YaHei","PingFang SC",sans-serif'
const classical='"STZhongsong","Songti SC",SimSun,serif'
const running='"STXingkai","STKaiti",KaiTi,"Kaiti SC",serif'
const graceful='"STLiti",LiSu,STFangsong,FangSong,serif'
const elegant='"Bodoni MT",Didot,Georgia,serif'
const script='"Brush Script MT","Segoe Script",cursive'
const normal='"Segoe UI",Arial,sans-serif'
const mono='Consolas,monospace'
const heavy='Impact,"Arial Black",sans-serif'
function emblem(c,x,y,i,r,fg,bg){
 c.save();c.translate(x,y);c.fillStyle=c.strokeStyle=fg;c.lineWidth=r*.087
 if(i===0||i===5){
  for(let j=0;j<6;j++){c.rotate(pi/3);c.beginPath();c.ellipse(0,r*.48,r*.21,r*.47,.38,0,tau);c.stroke()}
 }else if(i===1){
  c.strokeRect(-r,-r,2*r,2*r);c.strokeRect(-r*.83,-r*.83,1.66*r,1.66*r)
  c.font='bold '+(r*1.38)+'px '+running;c.fillText('屿',0,1)
 }else if(i===2){
  c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.fillStyle=bg
  for(let j=0;j<4;j++){c.rotate(pi/2);c.beginPath();c.ellipse(r*.376,r*.239,r*.34,r*.156,.94,0,tau);c.fill()}
 }else if(i===3||i===7){
  for(let j=0;j<3;j++){c.beginPath();c.moveTo(-r,r-j*.68*r);c.lineTo(0,-j*.68*r);c.lineTo(r,r-j*.68*r);c.stroke()}
 }else{
  c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
  for(let j=0;j<8;j++){c.rotate(pi/4);c.beginPath();c.moveTo(0,r*.27);c.lineTo(0,r*.84);c.stroke()}
 }
 c.restore()
}
export function directory(c,s,w){
 let id=Number(s.slice(2,-1)),q=w.directories[id]
 let a=q.a+(s.endsWith('r')?pi:0),cos=Math.cos(a),sin=Math.sin(a)
 c.save();c.translate(512,0);c.rotate(pi/2)
 const paper='#f3f1e6',ink='#202f32',accent='#0c6156'
 const rect=(x,y,W,H,t)=>{c.fillStyle=t;c.fillRect(x,y,W,H)}
 const text=(t,x,y,size,col,face=gothic,weight=600,width=111,align='left')=>{
  c.fillStyle=col;c.font=weight+' '+size+'px '+face;c.textBaseline='middle';c.textAlign=align;c.fillText(t,x,y,width)
 }
 rect(0,0,128,512,paper)
 rect(0,0,128,39,ink)
 text('i',16,21,23,paper,normal,700)
 text('街区图',114,21,14,paper,gothic,500,78,'right')
 text(q.name,8,67,23,ink);text(q.en,9,93,12,ink,normal,500)
 const dots=q.ids.map(i=>places[i]),dist=dots.map(p=>Math.hypot(q.x-p.x,q.z-p.z)),k=51/Math.max(36,...dist)
 c.save();c.translate(64,171);localPlan(w,c,q,a,k)
 function dot(x,y,r,t){
  c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 for(let p of dots){
  let dx=p.x-q.x,dz=p.z-q.z,x=k*(dx*cos+dz*sin),y=k*(dz*cos-dx*sin)
  dot(x,y,10,paper);dot(x,y,8.99,accent)
  text(p.i+1,x,y,10,'white',normal,700,14,'center')
 }
 dot(0,0,6.25,paper);dot(0,0,4.07,'#a93b22')
 c.save();c.translate(48,46);c.rotate(-a);c.fillStyle=ink;c.beginPath()
 c.moveTo(0,-10);c.lineTo(3,6);c.lineTo(0,4);c.lineTo(-3,6);c.closePath();c.fill()
 c.restore();c.restore()
 rect(9,246,6,6,'#a93b22');text('当前位置',22,249,11,ink)
 for(let i=0;i<3;i++){
  let p=dots[i],y=274+i*66
  rect(8,y,112,1,'#979f94')
  text(String(p.i+1).padStart(2,'0'),9,y+30,19,accent,normal,700,28)
  text(p.name,38,y+25,15,ink,gothic,600,83)
  const level=p.y===-29?'M1':p.y===-5?'M':p.y===10.2?'L3':p.y===6?'L2':'G'
  text(level,38,y+46,13,ink,normal,600)
 }
 rect(0,479,128,33,ink)
 text('HELIA',10,496,12,paper,normal,600);text('澄 屿',118,496,10,paper,gothic,500,47,'right')
 c.restore()
}
// Small-format window prints for the cinema, theatre and bookshop.
// Author in 256 × 400 units. The strip is folded vertically into one shop atlas cell.
function poster(c,i){
 c.save();c.translate(512,0);c.rotate(pi/2);c.scale(.5,512/400)
 const disc=(x,y,r,t)=>{c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 const ellipse=(x,y,w,h,a,t)=>{c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()}
 const block=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
 const label=(s,x,y,h,font,t,w=212,weight=500,align='center')=>{
  c.fillStyle=t;c.font=weight+' '+h+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,w)
 }
 const ink='#182f39',ivory='#f6ebce',clay='#bf4326',cream='#fff6d2'
 if(i===0){
  block(0,0,256,400,ink)
  for(let n=1;n<67;n++)disc(13+Math.abs(sin(n*37))*214,11+Math.abs(cos(n*5.4))*155,1+cos(n)*.69,ivory)
  disc(154,115,65,'#e69738');disc(154,115,58,'#ffbd69')
  for(let j=0;j<3;j++){
   let col=['#326772','#1f6572','#102530'][j]
   for(let k=0;k<16;k++){
    let x=k*17,y=145+31*j+sin(k*1.94+j)*17
    block(x,y,19,150,col);block(x+8,y-7,4,11,col)
    if(k%3===1)block(x+5,y+7,9,3,'#f5d68e')
   }
  }
  for(let k=0;k<21;k++){
   let v=k*4.5,x=128+sin(k*2.931)*36,w=151-k*5
   block(x-w*.5,223+v,w,2.4,k%3?'#4d9c9e':'#c1af7f')
  }
  c.fillStyle=ivory;c.beginPath();c.moveTo(144,164);c.lineTo(109,222);c.lineTo(144,217);c.fill()
  c.beginPath();c.moveTo(149,178);c.lineTo(171,211);c.lineTo(149,217);c.fill()
  label('A S T R A     •     0 1',128,28,14,normal,cream)
  label('远 潮',128,320,69,running,cream)
  label('F A R    T I D E S',128,366,18,elegant,ivory)
 }else if(i===1){
  block(0,0,256,400,ivory)
  for(let u of [87,198]){
   c.save();c.translate(u,u===87?186:277)
   for(let n=0;n<17;n++){
    c.rotate(2.39996)
    ellipse(0,54,21+6*sin(n),59,0,n%3===1?'#ffaf65':n%3?'#df5637':clay)
    ellipse(0,45,2,31,0,'#ffc789')
   }
   disc(0,0,26,ink)
   for(let n=0;n<23;n++)disc(21*cos(n),21*sin(n),2.32,cream)
   c.restore()
  }
  for(let j=0;j<7;j++)ellipse(61+j*21,272+45*sin(j),11,51,j*.9,j%2?'#164d48':'#6a8750')
  block(201,0,42,172,ink)
  label('午后花间',98,45,44,classical,ink,174,600)
  label('A    G A R D E N    I N   J U N E',99,80,13,normal,ink,158)
  for(let j=0;j<4;j++)label('天星影社'[j],221,37+j*31,22,classical,cream)
  label('A S T R A    •    0 2',12,377,14,normal,ink,111,500,'left')
 }else if(i===2){
  block(0,0,256,400,'#1b4341')
  block(0,27,256,2,ivory)
  for(let k=0;k<18;k++){
   let a=k*.319,b=158+58*sin(a)
   ellipse(74+k*7,201,11,b*.38,a,'#1a3431')
   ellipse(74+k*7,201,6,b*.38,a,k%2?'#f4b34a':'#ef724c')
  }
  label('弦与风',128,69,44,classical,ivory,180)
  label('C H A M B E R   M U S I C',128,312,14,normal,ivory)
  label('松 弦 厅',128,349,23,graceful,cream)
  block(0,376,256,2,ivory)
 }else{
  block(0,0,256,400,'#dfd5ae')
  label('澄屿图志',128,45,37,classical,ink)
  label('A T L A S   O F   H E L I A',128,81,15,normal,ink)
  disc(132,175,66,clay)
  for(let k=0;k<4;k++){
   c.fillStyle=['#c88648','#337072','#244d50',ink][k]
   c.beginPath();c.moveTo(0,400)
   for(let x=0;x<=256;x++)c.lineTo(x,188+k*39+cos(x*.016+k*3)*37+sin(x*.039+11.2*k)*8)
   c.lineTo(256,400);c.fill()
  }
  for(let j=0;j<29;j++)block(149+sin(j)*27,292+j*.137*j,1+.153*j*j,1+j*.082,'#9abc8e')
  label('港口与水系    ·    新书展',128,357,19,classical,cream)
 }
 c.strokeStyle=ivory;c.lineWidth=4;c.strokeRect(3,3,250,394)
 c.restore()
}
const counters=[
 ['今日茶席','Tea of the Day','小叶乌龙','茉莉冷泡','乌米糕'],
 ['开席','Kitchen','当季菜 / 小份','今日鲜汤','两人套餐'],
 ['咖啡','Coffee','手冲 / 单品','牛乳咖啡','海盐曲奇'],
 ['新鲜出炉','From the oven','今日小点','招牌礼盒','尝鲜装'],
 ['旬果','In Season','鲜榨果汁','季节拼篮','可代装箱'],
 ['新展','Exhibit','自由参观','下午导览','店内预约'],
 ['本日上映','Screenings','远潮   14:30','午后花间   17:00','远潮   19:40'],
 ['新到','Just in','精选 / 限量','礼物包装','请进店选购'],
 ['店内服务','At your service','欢迎咨询','到店取件','预约请进'],
 ['冰室','Gelato','芒果雪酪','海盐牛奶','双味杯']
]
function counter(c,index){
 const [name,en,...rows]=counters[index]
 c.save();c.translate(512,0);c.rotate(pi/2);c.scale(.5,512/310)
 c.fillStyle=index===6?'#3e2c27':'#233831';c.fillRect(0,0,256,310)
 c.lineWidth=2;c.strokeStyle='#ddcbaa';c.strokeRect(10,10,236,290)
 const draw=(t,y,h,font,col)=>{
  c.font=h+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,128,y,205)
 }
 draw(name,55,46,running,'#f9d393');draw(en,99,24,script,'#efe5c9')
 c.beginPath();c.moveTo(38,127);c.lineTo(218,127);c.stroke()
 for(let j=0;j<3;j++)draw(rows[j],161+46*j,28,'KaiTi,STKaiti,'+classical,'#faf2db')
 c.restore()
}
// Wipeable enamel price cards clipped to the tray lips. Only a short local
// name, the unit of sale and a price are visible from the customer side.
function marketPrice(c,s){
 const [,name,origin,number,unit]=s.split('|')
 const ink='#193e42',red='#973822'
 c.fillStyle='#fcf3d8';c.fillRect(0,0,512,128)
 c.fillStyle=ink;c.fillRect(9,8,8,112)
 c.textAlign='left';c.textBaseline='middle'
 c.font='bold 55px '+classical;c.fillText(name,35,44,224)
 c.font='600 28px '+gothic;c.fillText(origin,36,94,222)
 c.fillStyle=red;c.textAlign='right'
 c.font='600 44px '+gothic;c.fillText('¥',302,68)
 c.font='bold 89px '+elegant;c.fillText(number,402,64,99)
 c.fillStyle=ink;c.font='600 27px '+gothic;c.fillText('/ '+unit,490,80,76)
}
// The printed dial is static. Two brass pivots and needles are meshes above it.
function anemograph(c){
 const col='#294e49',accent='#ad4f27',ink='#273832'
 c.fillStyle='#e9e9d8';c.fillRect(0,0,512,128)
 c.save();c.scale(512/3.02,128/.974);c.translate(1.51,.479)
 c.textBaseline='middle';c.textAlign='center'
 function line(x,y,X,Y,h=.005,t=col){
  c.strokeStyle=t;c.lineWidth=h;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function txt(s,x,y,h,t=ink,f=gothic){
  c.save();c.translate(x,y);c.scale(.001,.001);c.fillStyle=t;c.font='600 '+(1000*h)+'px '+f
  c.fillText(s,0,0);c.restore()
 }
 for(let j=0;j<2;j++){
  c.save();c.translate(j?.552:-.552,0)
  for(let r of [.422,.41]){
   c.strokeStyle=col;c.lineWidth=.005;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
  }
  for(let i=0;i<(j?41:48);i++){
   const a=j?-2.29+4.58*i/40:tau*i/48,m=j?i%4:i%6
   const s=sin(a),h=-cos(a),r=m?.38:.346
   line(s*r,h*r,s*.405,h*.405,m?.006:.011,i===0&&!j?accent:col)
   if(!m){
    const label=j?String(i/4):['N','NE','E','SE','S','SW','W','NW'][i/6]
    txt(label,s*.296,h*.296,j?.065:i%12?.057:.082,!i&&!j?accent:ink,normal)
   }
  }
  txt(j?'m/s':'°',0,j?.214:.156,.079,ink,normal)
  c.restore()
 }
 for(let s of [-1,1]){
  const x=1.236*s
  txt(s<0?'来向':'风速',x,-.039,.113)
  txt(s<0?'FROM':'SPEED',x,.074,.063,col,normal)
  line(x-.15,.147,x+.15,.147,.007,accent)
  for(let j of [-1,1])line(1.453*s,j*.36,1.453*s,j*.39,.018)
 }
 c.restore()
}
function face(c,s,fg,bg,world){
 if(s==='@BREEZE')return anemograph(c)
 if(s.startsWith('@F|'))return departureFace(c,s)
 if(s.startsWith('@T|'))return marketPrice(c,s)
 if(s.startsWith('^Q'))return counter(c,+s[2])
 if(s.startsWith('^P'))return poster(c,+s[2])
 if(s.startsWith('^D'))return directory(c,s,world)
 if(s.startsWith('@Q'))return posterFace(c,...JSON.parse(s.slice(2)))
 if(s.startsWith('@W'))return panelFace(c,...JSON.parse(s.slice(2)))
 if(s.startsWith('^H'))return bannerFace(c,s[2])
 if(s.startsWith('@M'))return lineDiagram(c,s)
 if(s.startsWith('@I|'))return inCarLine(c,s,world.metro.stops)
 let style=-1,vertical=false
 const m=s.match(/^([~^])(\d+)\s/)
 if(m){style=+m[2];vertical=m[1]==='^';s=s.slice(m[0].length)}
 const [a,b]=s.split('|'),compact=a.replaceAll(' ','')
 if(style<0){
  if(/茶|书屋|书店|书院|花店|画廊|风物|食堂/.test(compact))style=1
  else if(/咖啡|面包|茶馆|饮水/.test(compact))style=4
  else if(/生鲜|农场|植物|屋顶菜园|育苗/.test(compact))style=2
  else if(/剧场|旅居|公馆|百货/.test(compact))style=5
  else if(/工坊|修补|车间|再造|材料|科学/.test(compact))style=3
  else if(/厕所|公共卫生|托育|学校|小学|邻里|药房|服务|便民/.test(compact))style=6
  else if(/^(M1|P |B1|B2|S )/.test(a)||/↑|↓|停车|出口|入库|车库/.test(a))style=8
  else style=9
 }
 const bgFill=c.createLinearGradient(0,0,0,128)
 bgFill.addColorStop(0,bg);bgFill.addColorStop(.81,bg);bgFill.addColorStop(1,bg)
 c.fillStyle=bgFill;c.fillRect(0,0,512,128)
 c.textAlign='center';c.textBaseline='middle'
 const ink=(s,x,y,h,font,w=470,weight='',spacing=0)=>{
  c.font=weight+' '+h+'px '+font;c.fillStyle=fg
  if('letterSpacing' in c)c.letterSpacing=spacing+'px'
  c.fillText(s,x+spacing*.5,y,w)
  if('letterSpacing' in c)c.letterSpacing='0px'
 }
 const rule=(x,y,w,h,col=fg)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 if(vertical){
  c.translate(512,0);c.rotate(pi/2)
  const font=[classical,running,gothic,graceful,classical,graceful,gothic,running][style%8]
  let chars=[...compact],n=chars.length,step=Math.min(103,440/n)
  c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(8,8,112,496)
  for(let j=0;j<n;j++)ink(chars[j],64,253+(j-(n-1)*.5)*step,Math.min(99,step*.96),font,103,style===2?'bold':'')
  return
 }
 if(!b){ink(a,256,65,76,style<6?classical:gothic,468,'bold');return}
 const brand=style<8
 if(style===0){
  rule(29,11,454,2);ink(b,256,55,83,elegant,462,'',4);ink(compact,256,103,26,classical,401,'',12)
 }else if(style===1){
  ink(compact,252,52,88,running,375,'',7)
  ink(b,254,105,24,classicRoman,401,'bold',4)
  emblem(c,464,65,1,26,fg,bg)
 }else if(style===2){
  emblem(c,64,64,2,40,fg,bg)
  ink(compact,298,52,61,'"YouYuan","Yuanti SC",'+gothic,354,'bold',5)
  ink(b.toLowerCase(),295,101,31,normal,368,'bold',2)
 }else if(style===3){
  rule(14,18,9,92);rule(32,18,4,92);ink(b,272,48,79,heavy,431,'',3)
  ink(compact,273,101,31,gothic,409,'bold',8)
 }else if(style===4){
  ink(b.toLowerCase().replace(/\b[a-z]/g,l=>l.toUpperCase()),251,50,80,script,453,'italic')
  rule(40,99,84,2);rule(388,99,84,2)
  ink(compact,256,103,30,classical,248,'',8)
 }else if(style===5){
  c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(10,10,492,108)
  c.lineWidth=1;c.strokeRect(16,16,480,96)
  ink(compact,256,51,72,graceful,393,'',9)
  ink(b,256,94,22,classicRoman,387,'bold',4)
  for(let x of [44,468])emblem(c,x,63,7,13,fg,bg)
 }else if(style===6||style===7){
  emblem(c,63,64,style,37,fg,bg)
  ink(a,293,50,63,style===7?classical:gothic,377,style===7?'':'bold')
  ink(b,293,102,26,style===7?elegant:normal,370,'600',3)
 }else if(style===10){
  // Vitreous enamel with two thin bronze keylines. A square of negative
  // space either side gives the Chinese characters room at an angle.
  c.strokeStyle=fg;c.lineWidth=2.2;c.strokeRect(7,7,498,114)
  for(let x of [22,490])for(let y of [23,105]){
   c.fillStyle=fg;c.beginPath();c.arc(x,y,3.1,0,tau);c.fill()
  }
  ink(compact,256,50,75,compact==='旧机务段'?classical:gothic,370,'bold',9)
  ink(b,256,101,26,mono,404,'600',3)
 }else if(style===8){
  ink(a,256,49,58,gothic,469,'bold')
  ink(b,256,102,28,mono,469,'bold',1)
  rule(11,15,4,98);rule(497,15,4,98)
 }else{
  let m=a.match(/^([A-D][1-4])\s+(.+)/)
  if(m){
   rule(10,10,100,108,fg)
   c.fillStyle=bg;c.font='bold 60px '+normal;c.fillText(m[1],60,64,94)
   ink(m[2],309,47,62,gothic,372,'600')
   ink(b,309,99,27,normal,375,'600',1)
  }else{ink(a,256,48,64,gothic,470,'bold');ink(b,256,101,27,normal,470,'600',2)}
 }
}
const classicRoman='"Palatino Linotype",Georgia,serif'
function printPlate(world){
 const density=typeof __STUDY_SCALE__==='undefined'?1:__STUDY_SCALE__
 const canvas=document.createElement('canvas');canvas.width=512*atlasColumns*density;canvas.height=8192*density
 const c=canvas.getContext('2d',{alpha:false})
 if(density<1)c.scale(density,density)
 if(world.signs.size>64*atlasColumns)throw Error('Atlas limit '+world.signs.size)
 for(let {i,s,c:fg,b:bg} of world.signs.values()){
  const cell=cellAt(i)
  c.save();c.translate(cell.x*512,cell.y*128);c.scale(cell.size,cell.size);c.beginPath();c.rect(0,0,512,128);c.clip()
  face(c,s,fg,bg,world);c.restore()
 }
 let tex=new T.CanvasTexture(canvas);tex.anisotropy=8;return tex
}
// Rasterise one page at a time. Limit the allocation on high density cards
// while preserving the pixel budget on multi-destination wayfinding.
export function makeAtlas(world,renderer,density=1,staged=false){
 if(!renderer)return printPlate(world)
 if(world.signs.size>64*atlasColumns)throw Error('Atlas limit '+world.signs.size)
 const target=Math.min(density,typeof __STUDY_SCALE__==='undefined'?1:__STUDY_SCALE__)
 const scale=atlasBands[1]?
  Math.floor(64*Math.min(.9375,target,renderer.capabilities.maxTextureSize/(atlasColumns*512)))/64:
  Math.floor(128*Math.min(target,renderer.capabilities.maxTextureSize/Math.max(8192,atlasColumns*512)))/128
 const h=128*scale,w=4*h,tw=w*atlasColumns,th=h*64
 const atlas=new T.DataTexture(null,tw,th,T.RGBAFormat,T.UnsignedByteType)
 atlas.anisotropy=8;atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipmapLinearFilter
 atlas.generateMipmaps=atlas.flipY=true
 atlas.source.dataReady=false
 function* pages(){
  atlas.needsUpdate=true
  renderer.initTexture(atlas)
  const cells=[];for(let sign of world.signs.values())cells[sign.i]=sign
  for(const band of atlasBands){
   const tile=document.createElement('canvas'),cols=band.step,rows=4
   const ratio=band.size*scale
   tile.width=512*ratio*cols;tile.height=128*ratio*rows
   const brush=tile.getContext('2d',{alpha:false,willReadFrequently:true})
   brush.scale(ratio,ratio)
   const page=new T.CanvasTexture(tile)
   for(let y=0;y<band.rows;y+=rows)for(let x=0;x<band.cols;x+=cols){
    brush.clearRect(0,0,cols*512,rows*128)
    for(let v=0;v<rows;v++)for(let u=0;u<cols;u++){
     const entry=cells[band.base+(y+v)*band.cols+x+u]
     if(!entry)continue
     brush.save();brush.translate(512*u,128*v)
     brush.beginPath();brush.rect(0,0,512,128);brush.clip()
     face(brush,entry.s,entry.c,entry.b,world)
     brush.restore()
    }
    const bottom=band.y+(y+rows)*band.size
    atlas.generateMipmaps=x+cols===band.cols&&bottom===64
    renderer.copyTextureToTexture(page,atlas,null,new T.Vector2(x*w*band.size,th-bottom*h))
    yield (bottom-rows*band.size*(1-(x+cols)/band.cols))/64
   }
   page.dispose();tile.width=tile.height=1
  }
 }
 if(staged){
  atlas.rebuild=async report=>{
   for(const progress of pages())await report(progress)
  }
 }else{
  const paint=()=>{for(const _ of pages()){}}
  paint()
  renderer.domElement.addEventListener('webglcontextrestored',paint)
 }
 return atlas
}
