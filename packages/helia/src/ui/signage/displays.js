// A small number of real, in-world information screens. Text updates only when
// the displayed minute, service or lift landing changes.
import * as T from 'three'
export const jp=' "Microsoft YaHei UI","PingFang SC","Noto Sans CJK SC",sans-serif'
export function display(parent,w,h,x,y,z,a,res=512){
 if(typeof document==='undefined')return ()=>{}
 const cv=document.createElement('canvas')
 cv.width=res;cv.height=Math.round(h/w*res)
 const ctx=cv.getContext('2d',{alpha:false}),tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 m.position.set(x,y,z);m.rotation.y=-a
 parent.add(m)
 let recent=null
 return (key,draw)=>{
  if(recent===key)return
  recent=key
  ctx.save();ctx.textAlign='left';ctx.textBaseline='middle'
  draw(ctx,cv.width,cv.height)
  ctx.restore();tex.needsUpdate=true
 }
}
