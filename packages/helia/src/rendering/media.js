import * as T from 'three'
import {finishes,skies,photoChannels,imageFile,printImages} from './finishes.js'
import {grade,yieldUI,sampleImage} from './quality.js'

// Embedded in the standalone edition, never fetched at runtime.
const jpeg=__HELIA_ASSETS__
export const clip=key=>jpeg[key]
async function photo(key){
 const im=new Image()
 im.src='data:image/jpeg;base64,'+jpeg[key]
 await im.decode()
 return im
}
export async function media(profile=grade(1),progress=null){
 const size=profile.finish, count=finishes.length
 const c=document.createElement('canvas');c.width=c.height=size
 const ctx=c.getContext('2d',{willReadFrequently:true}),stride=size*size*4
 ctx.imageSmoothingQuality='high'
 function data(img){
  ctx.setTransform(1,0,0,-1,0,size)
  ctx.drawImage(img,0,0,size,size);return ctx.getImageData(0,0,size,size).data
 }
 const color=new Uint8Array(stride*count),surface=new Uint8Array(stride*count)
 async function picture(key,limit,sky=false){
  const t=new T.Texture(await sampleImage(await photo(key),limit))
  if(sky)t.wrapS=T.RepeatWrapping
  else t.anisotropy=8
  t.needsUpdate=true
  return t
 }
 // Decode one family of three images at a time. Each family is folded into
 // two texture-array layers before moving on to the next material.
 for(let i=0;i<count;i++){
  const [id]=finishes[i],slice=i*stride
  const [albedo,normal,arm]=await Promise.all(photoChannels.map(ch=>photo(imageFile(id,ch))))
  color.set(data(albedo),slice);surface.set(data(normal),slice)
  const r=data(arm)
  for(let j=0;j<stride;j+=4){
   surface[slice+j+2]=r[j+1]
   surface[slice+j+3]=r[j]
  }
  progress?.((i+1)/(count+2))
  await yieldUI()
 }
 c.width=c.height=1
 function tex(d){
  const t=new T.DataArrayTexture(d,size,size,count)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
  return t
 }
 const [daySky,lateSky]=await Promise.all(skies.map(s=>picture(imageFile(s),profile.sky,true)))
 progress?.((count+1)/(count+2))
 const [indigo,journal,tidePrint,fanzine,plantPaper]=await Promise.all(printImages.map(name=>picture(name+'.jpg',profile.print)))
 progress?.(1)
 return {plantPaper:{value:plantPaper},fanzine:{value:fanzine},tidePrint:{value:tidePrint},journal:{value:journal},indigo:{value:indigo},daySky:{value:daySky},lateSky:{value:lateSky},albedos:{value:tex(color)},surfaces:{value:tex(surface)}}
}
