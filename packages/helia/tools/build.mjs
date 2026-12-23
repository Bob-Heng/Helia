import {book} from './cityBook.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import {appFile,packageFile,projectFile,trialFile} from '../paths.mjs'

const lite=process.argv.includes('--lite')
const trial=process.argv.includes('--trial')
const read=(name,encoding)=>{
 const value=fs.readFileSync(packageFile(name),encoding)
 return encoding==='utf8'?value.replace(/\r\n?/g,'\n'):value
}
const licence=fs.readFileSync(projectFile('node_modules/three/LICENSE'))
const result=await build({
 absWorkingDir:packageFile('.'),
 define:{__CITY_ATLAS__:'27',__STUDY_SCALE__:process.env.CITY_STUDY&&lite?'0.625':'1'},
 entryPoints:['src/app/main.js'],bundle:true,write:false,format:'iife',minify:true,target:'es2021',legalComments:'none'
})
const files=fs.readdirSync(packageFile('content/textures')).filter(f=>f.endsWith('.jpg'))
files.push('nightBus.mp3')
// Stable key order on both case-sensitive and case-insensitive filesystems.
files.sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:a.toLowerCase()>b.toLowerCase()?1:0)
const assets=Object.fromEntries(files.map(f=>[f,read('content/'+(f.endsWith('.mp3')?'audio/':'textures/')+f,'base64')]))
function sceneLibrary(){
 const fetch=(path,ext)=>Object.fromEntries(fs.readdirSync(packageFile(path)).filter(f=>f.endsWith(ext))
  .map(f=>[ext==='.gz'?f.slice(0,-3):f,read(path+'/'+f,'base64')]))
 const catalog=JSON.parse(read('content/props/catalog.json'))
 const actors=JSON.parse(read('content/actors/actors.json'))
 const images={...fetch('content/props','.webp'),...fetch('content/actors','.webp')}
 return {actors,catalog,images,actorData:fetch('content/actors','.gz').actors,models:fetch('content/props','.gz')}
}
const kit=lite?null:sceneLibrary()
const bookData=await book()
const program=result.outputFiles[0].text
 .replace('__HELIA_ASSETS__',()=>JSON.stringify(assets))
 .replace('__HELIA_PIANO__',()=>JSON.stringify(read('content/audio/mirror.mp3','base64')))
 .replace('__HELIA_LIBRARY__',()=>JSON.stringify(kit))
 .replace('__WALK_GRID__',()=>read('content/navigation/atlas.pgz','base64'))
 .replace('__CITY_BOOK__',()=>JSON.stringify(bookData))
 .replaceAll('</script','<\\/script')
const html=read('src/app/index.html','utf8')
 .replace('<!--NOTEBOOK-->',()=>read('src/ui/notebook/notebook.html','utf8'))
 .replace('/*STYLE*/',()=>read('src/app/style.css','utf8')+'\n'+read('src/ui/notebook/notebook.css','utf8'))
 .replace('/*APPLICATION*/',()=>'/*! Three.js\n'+licence.toString('utf8')+'\n*/\n'+program)
if(html.includes('__CITY_BOOK__')||!html.includes('id="notebook"')||!html.includes('id="filmOpen"'))throw Error('Incomplete interface')

const publish=!trial&&!lite
const title=publish?appFile('澄屿.html'):trialFile(lite?'低模测试.html':'体验测试.html')
if(process.argv.includes('--check')){
 if(!fs.existsSync(title)||!fs.readFileSync(title).equals(Buffer.from(html)))throw Error('Viewer is out of date. Run npm run build')
 if(publish&&!fs.readFileSync(appFile('THREE-LICENSE.txt')).equals(licence))throw Error('Three.js license is out of date')
}else{
 fs.mkdirSync(publish?appFile():trialFile(),{recursive:true})
 fs.writeFileSync(title+'.pending',html)
 fs.renameSync(title+'.pending',title)
 if(publish)fs.writeFileSync(appFile('THREE-LICENSE.txt'),licence)
}
console.log(title,Math.round(Buffer.byteLength(html)/1024)+' KiB')
