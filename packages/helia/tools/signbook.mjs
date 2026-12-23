// Print the same surveyed directory plates as the three-dimensional city in a small offline document.
import {appFile,packageFile} from '../paths.mjs'
import fs from 'node:fs'
import {build} from 'esbuild'
import {buildWorld} from '../src/world/world.js'
import {axisM} from '../src/world/layout/delta.js'
import {findPlace} from '../src/world/layout/destinations.js'
// Use the same passage, road and building layout as the playable page.
const w=buildWorld({visitor:true})
if(!w.visitor)throw Error('Street directory requires the visitor scene')
const market=findPlace('central.canopy-station')
const court=findPlace('central.west-sunken-plaza')
const plan=Object.fromEntries(['directories','pools','paths','crossingCurves','footpaths','trees','districts','lifts','passages'].map(k=>[k,w[k]]))
plan.stations=axisM.map((X,k)=>{
 const near=w.guides.filter(q=>q.data.code==='M1'&&q.y< -24&&Math.abs(q.x-X)<22)
 const station={
  name:near.find(q=>q.data.tone==='chalk'&&q.data.station),
  west:near.find(q=>Math.abs(q.y+25.86)<.01&&q.z<72),
  east:near.find(q=>Math.abs(q.y+25.86)<.01&&q.z>72)
 }
 if(!station.name||!station.west||!station.east)throw Error('Station marks '+k)
 return station
})
plan.public={
 court:w.guides.find(q=>q.data.dir==='down'&&q.data.code==='M'&&Math.hypot(q.x-court.x,q.z-court.z)<10),
 c2:w.guides.find(q=>q.data.code==='C2'&&q.data.icon==='lift'&&q.y<0&&q.y> -5),
 exit:w.guides.find(q=>q.data.tone==='exit'&&q.data.dir==='right'&&q.data.icon==='lift'&&q.y< -24&&Math.abs(q.x-market.x)<36)
}
for(const [name,sign] of Object.entries(plan.public))if(!sign)throw Error('Missing route sample in the visitor scene: '+name)
const bundle=await build({entryPoints:[packageFile('src/ui/signage/signbook.js')],write:false,bundle:true,minify:true,legalComments:'none',format:'iife',target:'es2021'})
const program=bundle.outputFiles[0].text.replace('__PLAN__',()=>JSON.stringify(plan)).replaceAll('</script','<\\/script')
let html=fs.readFileSync(packageFile('src/ui/signage/signbook.html'),'utf8').replace(/\r\n?/g,'\n').replace('/*DATA*/',()=>program)
const check=process.argv.includes('--check')
const output=check?appFile('导视图册.html'):process.argv[2]||appFile('导视图册.html')
if(check){
 if(!fs.existsSync(output)||fs.readFileSync(output,'utf8')!==html)throw Error('Sign book is out of date. Run npm run build:signs')
}else{
 fs.writeFileSync(output+'.pending',html)
 fs.renameSync(output+'.pending',output)
}
console.log('Street directory',html.length,plan.directories.length)
