// A twenty-one second Platform / Carriage continuity study at Canopy Market.
// The camera changes sides of the screen doors. Time does not stop between
// cuts. Three angles are attached to the rolling stock before travel easing.
import {stationTime,linePosition,carPitch,doorCentre} from '../transport/rail/platform.js'
import {frameAt} from './frames.mjs'
import edit from '../../content/cinema/edit.json' with {type:'json'}
const take=edit.find(s=>s.key==='14')
const start=stationTime(2,1,51)-8.5
const lamp=(x,z,side=1)=>[[x,-25.166,z+.137],154,[1,.91,.781],[6.18,.85],[x,-27.64,z+1.53*side],'Platform wash']
const lights=Array.from({length:12},(_,i)=>lamp(-111+i*7.,80))
const listed=[]
const crossing=carPitch-doorCentre
const scene=(title,frames,onboard,from,to,via,focus,extra={})=>{
 const key=String(31+listed.length)
 const t=start+listed.reduce((n,s)=>n+s.frames,0)/24
 const shot={...take,title,key,frames,t,from,to,via,rate:1,ease:.56,matchResident:true,lights,
  shutter:.428,crowd:58,limit:48,safety:.416,stop:3.1,ev:.258,carLight:118,subject:focus,...extra}
 if(onboard){
  // The X coordinates of the carriage angles are measured from the centre
  // bogie, independent of braking rate and duration of the dwell.
  shot.lenses=Array.from({length:frames},(_,i)=>{
   const {c,t:clock}=frameAt(shot,i),q=linePosition(clock,1)
   c[0]+=q.x;c[3]+=q.x
   return c.map(x=>+x.toFixed(7))
  })
 }
 listed.push(shot)
}
// Timepiece, left sleeve. The eyes move off the watch before her arm.
scene('抬眼',84,false,
 [-89.286,-27.683,79.221,-87.963,-27.832,78.313,33.65,1.526],
 [-88.899,-27.443,79.373,-88.097,-27.557,78.296,28.77,1.377],
 [-89.126,-27.576,79.336,-87.984,-27.774,78.322,30.63,1.457],1581)
// Look sideways from the adjacent seat. The upper strap stays in frame.
scene('入站',96,true,
 [14.661,-27.551,80.168,14.484,-27.346,81.268,41.51,.753],
 [14.853,-27.587,80.187,14.335,-27.503,81.308,37.94,1.152],
 [14.749,-27.574,80.174,14.422,-27.453,81.271,39.75,1.081],4162,{strapBounce:7.68,carLight:102.4,stop:2.8})
// Drop the focus from the six station names to the threshold.
scene('千叶市集',96,true,
 [7.588,-27.548,82.714,crossing,-27.219,80.309,29.91,2.846],
 [7.16,-27.649,82.615,crossing,-27.733,79.388,35.24,3.289],
 [7.38,-27.556,82.667,crossing,-27.422,80.239,34.5,2.074],4128,{stop:4.67})
// Match the bottle carrier's first foot on the white terrazzo.
scene('先下后上',72,false,
 [-66.769,-27.769,75.66,-63.395,-28.141,78.763,33.62,4.562],
 [-65.886,-27.519,75.103,-63.462,-27.963,79.843,31.35,5.164],
 [-66.237,-27.639,75.042,-63.554,-28.135,78.139,35.97,4.116],4130,{stop:3.96})
// Turn with the arriving neighbour. The electronic chime is heard twice.
scene('转身',60,true,
 [9.051,-27.501,82.953,8.397,-27.633,81.324,38.19,1.571],
 [8.927,-27.498,82.898,8.536,-27.652,81.406,37.88,1.416],
 [8.989,-27.502,82.956,8.486,-27.653,81.373,36.98,1.395],4130,{stop:3.74})
// The woman left on the platform steps closer for the next service.
scene('下一班',96,false,
 [-59.546,-27.644,75.889,-62.421,-27.688,78.661,26.97,3.669],
 [-60.36,-27.475,75.674,-62.656,-27.691,78.963,31.32,3.52],
 [-59.844,-27.538,75.723,-62.394,-27.699,78.817,29.21,3.526],4131)
export const connections=listed
export const trainDuration=listed.reduce((n,q)=>n+q.frames,0)
export function trainCut(n){
 if(!Number.isInteger(n)||n<0||n>=trainDuration)return null
 let f=n
 for(const s of connections){
  if(f<s.frames)return {key:s.key,title:s.title,...frameAt(s,f),mark:n}
  f-=s.frames
 }
 return null
}
