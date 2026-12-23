// Resolution and visibility can change in place. The texture budget is
// chosen before the atlas, finishes and character images are decoded.
const low={
 id:'low',q:.74,label:'低',hint:'保留完整路线和人群，用简化模型显示近景。',
 geometry:280,scale:.78,dpr:1,pixels:960000,edge:1280,far:1280,near:0,reflection:0,ao:false,
 crowd:.4,range:.54,stock:.41,propRange:0,propFaces:0,trees:0,actorRange:0,people:0,
 atlas:.4375,finish:512,sky:1280,print:960,actorMap:0,propMap:0
}
const medium={
 id:'medium',q:1,label:'中',hint:'近景人物 12 米，精细陈设 16 米。适合连续漫游。',
 geometry:420,scale:1,dpr:1,pixels:1440000,edge:1600,far:2048,near:1536,reflection:0,ao:false,
 crowd:.61,range:.78,stock:.68,propRange:16,propFaces:290000,trees:1,actorRange:12,people:8,
 atlas:.625,finish:768,sky:2048,print:1536,actorMap:512,propMap:384
}
const high={
 id:'high',q:1.36,label:'高',hint:'近景人物 22 米，精细陈设 32 米。开启水面倒影和接触阴影。',
 geometry:660,scale:1,dpr:1.5,pixels:3240000,edge:2400,far:3072,near:2304,reflection:.41,ao:true,
 crowd:.95,range:1.15,stock:1.05,propRange:32,propFaces:970000,trees:3,actorRange:22,people:18,
 atlas:1,finish:1024,sky:4096,print:3392,actorMap:1536,propMap:1024
}
export const grades=[low,medium,high]
export const grade=q=>grades.find(s=>s.q===q||s.id===q)||medium
export function dimensions(w,h,ratio,p){
 const scale=Math.min(p.scale*Math.min(ratio||1,p.dpr),p.edge/Math.max(w,h),Math.sqrt(p.pixels/(w*h)))
 return Math.max(1/Math.min(w,h),scale)
}
const pref='helia.quality.v1'
export function initialGrade(){
 const params=new URLSearchParams(location.search)
 let stored
 try{stored=localStorage.getItem(pref)}catch{}
 return grade(params.get('quality')||stored)
}
export function rememberGrade(p){
 try{localStorage.setItem(pref,p.id);return true}catch{return false}
}
export function yieldUI(paint=false){
 if(!paint||document.hidden)return new Promise(resolve=>setTimeout(resolve,0))
 // Resume after a paint, so a queue of continuations cannot starve pointer input.
 return new Promise(resolve=>{
  const fallback=setTimeout(resolve,86)
  requestAnimationFrame(()=>{clearTimeout(fallback);setTimeout(resolve,0)})
 })
}
// Uploaded bitmaps use the same bottom-left origin as the original HTML images.
// A CPU copy at full resolution would otherwise remain live for every small prop.
export async function sampleImage(im,limit){
 const width=im.naturalWidth,height=im.naturalHeight
 const scale=Math.min(1,limit/Math.max(width,height))
 if(scale>=1)return im
 const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale))
 if(typeof createImageBitmap==='function'){
  try{
   return await createImageBitmap(im,{imageOrientation:'flipY',resizeWidth:w,resizeHeight:h,resizeQuality:'high',premultiplyAlpha:'none'})
  }catch{}
 }
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d')
 ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h)
 return c
}
