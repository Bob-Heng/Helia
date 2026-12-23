// Public information has one graphic grammar. Shop lettering is a separate system.
// Each cell is designed for its actual panel proportions, even on the long eaves signs.
export const palettes={
 chalk:['#ecece4','#1f3034','#096155','#586568'],
 stone:['#e3e2d6','#273334','#176659','#59605c'],
 ink:['#263438','#f2f2e9','#94d5c2','#c0cbca'],
 rail:['#1e3038','#f5f6ed','#73cebc','#c2d0d0'],
 lift:['#e7e7df','#273335','#12665e','#55615e'],
 exit:['#253136','#fff3cf','#f8c554','#ebd9a8'],
 wood:['#443e35','#f9f4e4','#ddbe85','#d3c9ae'],
 bronze:['#352f2a','#f5f0df','#e2c394','#d7cbb5'],
 road:['#23373a','#f2f6ed','#fcbb54','#d4e0d9']
}
const ink='#223337',jade='#08685e',sun='#f4c356'
const han='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
const roman='"Segoe UI",Arial,sans-serif'
function copy(c,s,x,y,h,max,color,weight=500,align='left',font=han){
 if(!s)return
 c.fillStyle=color;c.font=weight+' '+h+'px '+font;c.textAlign=align;c.textBaseline='middle'
 c.fillText(s,x,y,Math.max(1,max))
}
const latin=s=>s?s.trim().split(/(\s+)/).map(x=>/^(?:EV|M1|N2|F1|WC|L[2-8]|P[1-3]|B[123]|R|A|B|C|D)$/.test(x)?x:x.toLowerCase().replace(/^[a-z]/,t=>t.toUpperCase())).join('').replace(/\s+/g,' '):''
function disk(c,x,y,r,fill){
 c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function line(c,x,y,...v){
 c.beginPath();c.moveTo(x,y);for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.stroke()
}
const angles={right:0,up:-.5,left:1,down:.5,ne:-.25,nw:-.75,se:.25,sw:.75}
function arrow(c,x,y,dir,col,size=1){
 c.save();c.translate(x,y)
 if(dir==='back'){
  c.scale(size,size);c.strokeStyle=col;c.lineWidth=8.3
  c.lineCap='butt';c.lineJoin='miter';c.beginPath()
  c.moveTo(-21,28);c.lineTo(-21,-8);c.arc(0,-8,21,Math.PI,2*Math.PI)
  c.lineTo(21,23);c.stroke();line(c,2,5,21,25,40,5);c.restore();return
 }
 c.rotate(angles[dir]*Math.PI);c.scale(size,size)
 c.strokeStyle=col;c.lineCap='butt';c.lineJoin='miter';c.lineWidth=8.3
 line(c,-31,0,27,0);line(c,4,-24,28,0,4,24);c.restore()
}
function symbol(c,x,y,key,col,paper){
 c.save();c.translate(x,y);c.fillStyle=c.strokeStyle=col;c.lineWidth=5.4;c.lineCap='round';c.lineJoin='round'
 const rect=(x,y,w,h,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()}
 const fill=(x,y,w,h,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 if(key==='lift'||key==='carLift'){
  rect(-29,-15,58,49,5)
  for(let s of [-1,1]){
   line(c,14*s,-25,14*s,-41)
   const d=s>0?-25:-41
   line(c,14*s-7,d-s*7,14*s,d,14*s+7,d-s*7)
   if(key==='lift'){disk(c,s*10,-3.5,4.65,col);fill(s*10-6.5,4,13,13,3);line(c,s*10,15,s*10,24)}
  }
  if(key==='carLift'){rect(-17,7,34,10,2);line(c,-15,6,-11,-1,11,-1,15,6);for(let s of [-1,1])line(c,12*s,17,12*s,21)}
 }else if(key==='wc'){
  c.lineWidth=3;line(c,0,-31,0,32)
  for(let s of [-1,1]){
   disk(c,s*21,-23,7.5,col)
   fill(s*21-10,-12,20,24,5)
   if(s>0){c.beginPath();c.moveTo(21,-12);c.lineTo(36,16);c.lineTo(6,16);c.fill()}
   for(let j of [-1,1])fill(s*21-3+4.7*j,8,6,24,2)
  }
 }else if(key==='train'){
  rect(-24,-32,48,49,8);fill(-17,-22,34,18,4)
  for(let s of [-1,1]){disk(c,s*12,6.7,3.7,col);line(c,s*13,18,s*22,31)}
  line(c,-16,26,16,26)
 }else if(key==='stairs'){
  line(c,-35,26,-19,26,-19,11,-2,11,-2,-4,15,-4,15,-20,32,-20)
  line(c,-31,-9,-8,-32,-23,-32);line(c,-8,-32,-8,-18)
 }else if(key==='info'){
  disk(c,0,0,32,col);disk(c,0,-15,4.67,paper);c.fillStyle=paper;fill(-4,-5,8,24,2)
 }else if(key==='drink'||key==='cafe'){
  if(key==='drink'){
   c.beginPath();c.moveTo(0,-35);c.bezierCurveTo(-62,52,61,52,0,-35);c.stroke()
   c.beginPath();c.arc(0,9,11,.44,1.45);c.stroke()
  }else{
   rect(13,-12,19,19,7);c.beginPath();c.roundRect(-28,-17,46,33,[1,1,14,14]);c.fill();line(c,-31,25,22,25)
  }
 }else if(key==='lockers'){
  rect(-29,-29,58,60,4);line(c,-29,-1,29,-1);line(c,0,-29,0,31)
  for(let i of [-19,9])for(let j of [-19,11])line(c,i,j,i,j+7)
 }else if(key==='tickets'){
  c.save();c.rotate(-.38);rect(-30,-18,60,36,3);c.setLineDash([4,7]);c.lineWidth=3.75;line(c,11,-15,11,15);c.restore()
 }else if(key==='ferry'){
  line(c,-28,18,-35,-4,0,-14,35,-4,28,18)
  line(c,-21,-9,-21,-23,21,-23,21,-9);line(c,-5,-24,-5,-31,5,-31,5,-24);line(c,0,-13,0,15)
  c.beginPath();c.moveTo(-34,27);for(let j=0;j<3;j++)c.bezierCurveTo(-27+j*23,14,-22+j*23,39,-11+j*23,27);c.stroke()
 }else if(key==='tree'){
  line(c,0,9,0,32);c.beginPath();c.moveTo(-18,12);c.bezierCurveTo(-51,10,-10,-36,0,-36);c.bezierCurveTo(11,-36,49,12,18,12);c.closePath();c.stroke()
 }else if(key==='aid'){
  fill(-10,-29,20,58,2);fill(-29,-10,58,20,2)
 }else if(key==='gate'){
  line(c,1,28,-23,28,-23,-27,1,-27);arrow(c,11,0,'right',col,.72)
 }else if(key==='bag'){
  rect(-28,-16,56,44,4);c.beginPath();c.arc(0,-15,12,Math.PI,2*Math.PI);c.stroke()
 }else if(key==='map'){
  line(c,-30,-25,-10,-30,10,-24,30,-29,30,25,10,30,-10,24,-30,29,-30,-25);line(c,-10,-30,-10,24);line(c,10,-24,10,30)
 }else if(key==='bike'){
  for(let dx of [-21,21]){c.beginPath();c.arc(dx,11,13,0,Math.PI*2);c.stroke()}
  line(c,-21,11,-10,-9,0,11,-21,11);line(c,0,11,13,-11,-10,-9);line(c,21,11,10,-23,20,-23)
 }else if(key==='cart'){
  line(c,-28,-31,-19,19,29,19);for(let x of [-18,21])disk(c,x,27,5,col);rect(-7,-17,34,27,3)
 }else copy(c,key,0,2,57,69,col,600,'center',roman)
 c.restore()
}
const railBadge=(code,portal)=>!portal&&['M1','N2','F1','S'].includes(code)
function emblem(c,x,y,code,station,color,paper,face,portal){
 const route=railBadge(code,portal)
 if(route){
  const base=code==='M1'?jade:code==='F1'?'#276a7a':code==='S'?'#96521c':'#325e86'
  disk(c,x,y,43,paper)
  c.strokeStyle=base;c.lineWidth=7.6;c.beginPath();c.arc(x,y,36.7,0,Math.PI*2);c.stroke()
  if(station){
   copy(c,code,x,y-13,21,47,ink,700,'center',roman)
   copy(c,station,x,y+12,32,49,ink,700,'center',roman)
  }else copy(c,code,x,y,code==='S'?46:36,56,ink,700,'center',roman)
 }else{
  const tag=face==='exit'
  if(tag){c.fillStyle=sun;c.beginPath();c.roundRect(x-40,y-36,80,72,5);c.fill()}
  copy(c,code,x,y,code.length>2?39:51,77,tag?ink:color,600,'center',roman)
 }
}
// Keep the same enamel, DIN-style route number and arrow as the single
// cassette. Stagger straight and diverging movements on two reading lines.
function laneFace(c,lines,w,palette){
 const [,fg,accent,secondary]=palette
 c.fillStyle=secondary;c.globalAlpha=.44;c.fillRect(17,63,w-34,1.8);c.globalAlpha=1
 for(const [j,{dir,code,title,note}] of lines.entries()){
  const y=j?94.7:33.6,right=dir==='right'||dir==='ne'
  let a=15,b=w-15
  arrow(c,right?b-20:a+20,y,dir,fg,.611)
  if(right)b-=53;else a+=53
  const gap=code.length>=3?76:61
  copy(c,code,a+gap/2,y+1,code.length===1?33:28.5,gap-3,accent,650,'center',/^[A-Z]/.test(code)?roman:han)
  a+=gap+10
  c.fillStyle=secondary;c.globalAlpha=.53;c.fillRect(a-3,y-17,1.5,34);c.globalAlpha=1;a+=11
  if(note){
   const span=note.length>4?82:67
   copy(c,note,b,y+1,27,span,fg,600,'right',roman);b-=span+10
  }
  copy(c,title,a,y+1,32,b-a,fg,600)
 }
}
// Parking directories use rows, distinct from the lane panels beyond them.
function parkingIndex(c,rows,w,palette,right){
 const [bg,fg,accent,secondary]=palette
 const cy=right?44:64
 c.fillStyle=fg;c.beginPath();c.roundRect(14,cy-32,64,64,10);c.fill()
 copy(c,'P',46,cy+1,52,50,bg,700,'center',roman)
 if(right)copy(c,'右道',46,99,30,65,fg,600,'center')
 c.fillStyle=secondary;c.globalAlpha=.44;c.fillRect(95,63,w-112,1.65);c.globalAlpha=1
 const x=193
 for(const [i,{zone,names}] of rows.entries()){
  const y=i?94:34
  copy(c,zone,99,y,39,70,accent,600)
  c.fillStyle=secondary;c.globalAlpha=.54;c.fillRect(176,y-17,1.75,32);c.globalAlpha=1
  const text=names.join(' · ')
  const size=Math.min(36.5,(w-x-14)/(names.join('').length+.96*(names.length-1)))
  copy(c,text,x,y+1,Math.max(31,size),w-x-14,fg,600)
 }
}
// A driver reads the white road name first and the amber parking zones
// immediately after it. Collector signs omit the first field entirely.
function routeFace(c,lines,w,palette){
 const [,fg,accent,secondary]=palette,two=lines.length===2
 if(two&&w>=600){
  // Full-width gantries have a bay above each lane. Put a left-hand
  // option over the left lane, and a right-hand option over the right.
  c.fillStyle=secondary;c.globalAlpha=.6;c.fillRect(w*.5-1,13,2,102);c.globalAlpha=1
  for(const [i,{title,zones,note,dir,via,caption,secondDir}] of lines.entries()){
   const low=i*w*.5+17,high=(i+1)*w*.5-17
   const start=i?low:low+70,end=i?high-70:high,space=end-start
   const head=title||zones,sub=caption||(title?[zones,via].filter(Boolean).join(" · "):note)
   if(secondDir){
    for(const [j,label] of [title,caption].entries()){
     const y=j?94:34
     arrow(c,i?high-29:low+29,y,j?secondDir:dir,fg,.58)
     copy(c,label,start,y,41,space,fg,600)
    }
    continue
   }
   arrow(c,i?high-29:low+29,64,dir,fg,.85)
   const place=note&&title?Math.min(102,space*.426):0
   const y=sub?42:65
   copy(c,head,start,y,sub?47:51,space-place,title?fg:accent,600)
   if(place)copy(c,note,end,43,32,place-5,secondary,600,'right',roman)
   if(sub)copy(c,sub,start,94,35,space,title&&!caption?accent:secondary,600,'left',title?han:roman)
  }
  return
 }
 if(two){
  c.fillStyle=secondary;c.globalAlpha=.44;c.fillRect(17,63,w-34,1.8);c.globalAlpha=1
 }
 for(const [j,item] of lines.entries()){
  const {dir,title,zones,bays,note,via}=item
  const right=dir==='right'||dir==='ne',y=two?(j?94.7:33.6):64
  const h=two?37.5:52,margin=two?12:21,room=two?52:78
  let a=margin,b=w-margin
  arrow(c,right?b-room*.4:a+room*.4,y,dir,fg,two?.606:.9)
  if(right)b-=room;else a+=room
  if(note){
   const space=note.length>4?82:66
   copy(c,note,b,y+1,26,space,fg,600,'right',roman);b-=space+12
  }
  const fields=[]
  if(title)fields.push([title,h,fg,han])
  if(zones)fields.push([zones,title?h*.877:h,accent,han])
  if(via)fields.push([via,h*.877,fg,han])
  if(bays)fields.push([bays,h*.941,fg,han])
  const width=fields.map(([s,t,,f])=>{
   c.font='600 '+t+'px '+f;return (c.measureText(s)?.width??s.length*t)+1
  })
  const gutter=two?22:42
  const span=width.reduce((s,n)=>s+n)+gutter*(width.length-1)
  const size=Math.min(1,(b-a)/span)
  if(!two)a+=Math.max(0,b-a-span)*.43
  else a+=Math.min(15,Math.max(0,b-a-span)*.18)
  for(let [i,[s,t,col,f]] of fields.entries()){
   const dx=width[i]*size
   if(i){
    c.fillStyle=secondary;c.globalAlpha=.58;c.fillRect(a-gutter*size*.5-1,y-h*.488,1.8,h*.976);c.globalAlpha=1
   }
   copy(c,s,a,y+1,t,dx,col,600,'left',f)
   a+=dx+gutter*size
  }
 }
}
// Keep the lateral branches at the left and right edges on every approach.
// A hooked return arrow means behind the reader. The down arrow remains
// reserved for stairs and changes of level.
function forkFace(c,forks,w,palette){
 const [bg,fg,accent,secondary]=palette
 c.fillStyle=secondary;c.globalAlpha=.43
 c.fillRect(14,63.3,w-28,1.4);c.fillRect(w/2-.72,10,1.44,108);c.globalAlpha=1
 const rest=forks.filter(f=>!f.dir)
 for(const [i,dir] of ['up','back','left','right'].entries()){
  const item=forks.find(f=>f.dir===dir)||rest.shift()
  if(!item)continue
  const right=i%2===1,y=i<2?32.4:94.8
  let a=right?w/2+13:12,b=right?w-12:w/2-13
  const x=right?b-18:a+18
  if(item.dir)arrow(c,x-(dir==='back'?4:0),y,item.dir,fg,.52)
  else if(item.icon){
   c.save();c.translate(x,y);c.scale(.466,.466)
   symbol(c,0,0,item.icon,accent,bg);c.restore()
  }else if(item.tag)copy(c,item.tag,x,y+1,26,40,accent,650,'center',roman)
  if(right)b-=47;else a+=47
  const small=item.extra?60:0,number=item.note?69:0
  copy(c,item.title,a,y-10.7,27.8,b-a-number,fg,600)
  if(item.note)copy(c,item.note,b,y-10,23.3,number-5,fg,550,'right',roman)
  copy(c,item.sub,a,y+15.4,18.9,b-a-small,item.rail?accent:secondary,500)
  if(item.extra)copy(c,item.extra,b,y+15.2,18.9,small-5,item.rail?accent:secondary,550,'right',roman)
 }
}
export function panelFace(c,v,aspect){
 const {title,sub,code,station,dir,icon,tone='chalk',note}=v
 let [bg,fg,accent,secondary]=palettes[tone],w=128*aspect
 c.save();c.scale(4/aspect,1)
 c.fillStyle=bg;c.fillRect(0,0,w+.12,128)
 if(v.forks){forkFace(c,v.forks,w,palettes[tone]);c.restore();return}
 if(v.parkingDirectory){parkingIndex(c,v.parkingDirectory,w,palettes[tone],v.rightLane);c.restore();return}
 if(v.routes){routeFace(c,v.lanes,w,palettes[tone]);c.restore();return}
 if(v.lanes){laneFace(c,v.lanes,w,palettes[tone]);c.restore();return}
 let l=23,r=w-23
 if(dir){
  let right=dir==='right'||dir==='ne'||dir==='se'
  arrow(c,right?r-32:l+32,64,dir,tone==='exit'?sun:fg,.934)
  if(right)r-=85;else l+=85
 }
 if(code){
  emblem(c,l+43,64,code,station,accent,'#f9f9f1',tone,v.portal);l+=103
 }
 if(icon&&(!code||r-l>=334)){
  symbol(c,l+37,65,icon,tone==='exit'?sun:fg,bg);l+=92
 }
 if(code&&!railBadge(code,v.portal)&&tone!=='exit'&&!icon){
  c.fillStyle=secondary;c.fillRect(l-2,25,1.77,78);l+=24
 }
 if(note){
  c.fillStyle=secondary;c.fillRect(r-123,31,1.6,66)
  copy(c,note,r-6,66,26,107,fg,500,'right',roman);r-=145
 }
 let pad=v.align==='center'||(!dir&&!code&&!icon&&!note)
 let shift=pad?(l+r)/2:l
 let type=pad?'center':'left',h=sub?46:50
 const room=Math.max(50,r-l)
 if(!pad&&room>title.length*62+118)shift+=6
 copy(c,title,shift,sub?44:65,h,room,fg,600,type)
 if(sub)copy(c,latin(sub),shift,94,27,room,secondary,500,type,roman)
 c.restore()
}
// Line diagrams are read from the actual viewing side of the platform.
// A pair of neighbouring cells forms one six-stop diagram over the doors.
// Derive its order from the route, including the return train.
export function inCarLine(c,s,stations){
 const [,d,h]=s.split('|').map(Number),paper='#eef0e7'
 c.fillStyle=paper;c.fillRect(0,0,512,128)
 c.strokeStyle=jade;c.lineWidth=6
 line(c,h?0:87,31,h?425:512,31)
 for(let i=0;i<3;i++){
  const k=h*3+i,j=d>0?k:5-k,x=87+169*i
  disk(c,x,31,12,ink);disk(c,x,31,6.95,paper)
  if(i<2)arrow(c,x+84.5,31,'right',jade,.383)
  copy(c,stations[j].name,x,71,26.5,151,ink,600,'center')
  copy(c,latin(stations[j].en),x,102,18,154,'#465a5c',500,'center',roman)
 }
}
export function lineDiagram(c,s){
 const slot=Number(s[2]),north=s[3]==='N'
 const names=['西埠船坞','西湾社区','千叶市集','穹顶图书馆','望海住区','东洲会展']
 const paper='#f1f2ea',pale='#637577'
 c.fillStyle=paper;c.fillRect(0,0,512,128)
 let x=j=>46+j*84,here=north?slot:5-slot
 // Both directions depart to the viewer's left on this island. Keep the forward
 // stations saturated and reduce the weight of the section the train has traversed.
 c.lineWidth=4;c.strokeStyle=pale;line(c,x(here),61,x(5),61)
 c.strokeStyle=jade;c.lineWidth=7;line(c,x(0),61,x(here),61)
 if(here>0)arrow(c,x(here)-40,61,'left',jade,.43)
 for(let i=0;i<6;i++){
  let j=north?i:5-i,h=j===slot,cur=i>here?pale:ink
  disk(c,x(i),61,h?13.5:8.4,h?ink:i<here?jade:cur);disk(c,x(i),61,h?8.8:4.2,h?sun:paper)
  if(h){
   c.fillStyle=ink;c.beginPath();c.roundRect(x(i)-32,8,64,32,5);c.fill()
   copy(c,'本站',x(i),24,18,56,paper,600,'center')
  }else copy(c,String(j+1).padStart(2,'0'),x(i),28,20,54,cur,600,'center',roman)
  copy(c,names[j],x(i),97,17.65,80,ink,h?700:500,'center')
 }
}
export function bannerFace(c,id){
 const shade=id==='A'?'#885235':'#275a53'
 c.save();c.translate(512,0);c.rotate(Math.PI/2)
 c.fillStyle='#dedfd3';c.fillRect(0,0,128,512)
 copy(c,id,64,79,78,87,shade,500,'center',roman)
 c.strokeStyle=shade;c.lineWidth=1.2
 line(c,34,141,94,141)
 const name=id==='A'?'循环材料':'清洁能源'
 for(let j=0;j<4;j++)copy(c,name[j],64,190+43*j,30,80,ink,500,'center')
 // Quiet, woven linework tied to the theme of each hall.
 c.strokeStyle=shade
 for(let i=0;i<9;i++){
  c.beginPath();c.moveTo(-6,378+11*i)
  c.bezierCurveTo(81,402+i*13,83,322+i*17,139,359+i*16);c.stroke()
 }
 c.restore()
}
// Full-size flap leaves. Retain a common character height across cells.
// The rear face comes to the front after a half turn about the X axis.
export function departureFace(c,s){
 const [,line,cell,a]=s.split('|'),j=+line,k=+cell,aspect=+a
 const [bg,fg,accent,muted]=palettes.rail,w=128*aspect
 c.save()
 if(k===4){c.translate(512,128);c.rotate(Math.PI)}
 c.scale(4/aspect,1)
 c.fillStyle=bg;c.fillRect(0,0,w+.1,128)
 const [code,name,latin,platform]=[
  ['R14','银沙港','Silver Harbour','01'],
  ['R29','橙屿湾','Orange Bay','02'],
  ['N2','北汀','North Campus','A']
 ][j]
 if(k===0){
  c.fillStyle=j===2?accent:'#abc7d0';c.fillRect(9,23,7,82)
  copy(c,code,w*.52,61,78,w-48,j===2?accent:fg,600,'center',roman)
 }else if(k===1){
  copy(c,name,22,66,70,306,fg,600)
  copy(c,latin,310,71,53,w-348,muted,400,'left',roman)
 }else if(k===2){
  copy(c,'站台',32,48,47,129,muted,500)
  copy(c,'Track',32,95,36,129,muted,400,'left',roman)
  copy(c,platform,.699*w,61,82,151,fg,600,'center',roman)
 }else{
  const open=k===4,col=open?accent:muted
  copy(c,open?(j===2?'上车':'检票'):'候车',38,66,65,184,open?accent:fg,600)
  copy(c,open?'Boarding':'Waiting',222,69,53,w-245,col,500,'left',roman)
 }
 c.restore()
}
