// Facial motion is separate from the bone palette. All coefficients are
// functions of scene time and actor identity, so a resumed render or a cut
// between two cameras cannot restart a blink.
import {clamp,smooth,sin,cos,tau,max,min,abs} from '../../core/geo.js'
const fade=(t,a,b)=>smooth(clamp((t-a)/(b-a)))
const pulse=(t,a,b,c,d)=>fade(t,a,b)*(1-fade(t,c,d))
const frac=t=>t-Math.floor(t)
// Move the cut between cycles into the fully open part of the interval.
// The first lid movement can lead its nominal beat by 128 ms. If the
// clock wraps on the beat, the first frames of that blink disappear.
const flick=x=>pulse(x,0,.082,.107,.238)
export function eyelid(t,s){
 const P=3.692+.712*sin(3.23*s)
 const phase=(t+.521*sin(.711*t+s)+s*1.342)/P
 const n=Math.floor(phase+.25)
 const b=(phase-n)*P-.251-.289*sin(n*2.738+3.79*s)
 return max(flick(b+.09),sin(s*2.169+n*4.697)>.804?.823*flick(b-.219):0)
}
export function expression(act,mode){
 const out=act.face??=new Float32Array(8)
 const t=act.time,s=act.seed
 out[0]=max(eyelid(t,s),act.reflex||0)
 // Close the eye on the far side of a viewfinder independently.
 act.shade=act.shoot?.hold ? (.958+.027*cos(4.681*t))*act.shoot.hold : 0
 if(act.sip){
  out[0]+=((.061*act.sip+.094*act.tip)*(1-out[0]))
 }
 const chat=mode==='talk'||mode==='serve',seated=mode==='sit'||mode==='cafe'
 const cue=mode==='serve'?act.gesture:act.voice||0
 let syll=t*(3.307+.464*cos(s))+.269*sin(4.858*t+s)+.148*sin(6.34*t+1.252*s)
 const accent=.622+.145*cos(2.982*t+s)+.162*cos(13.26*t+s*4.119)
 const vowel=.532-.296*cos(tau*syll)+.147*sin(7.61*t+s)
 out[1]=clamp((.301*accent+vowel)*cue)
 // Part the lips a moment before the tumbler is in place, let them close
 // with the swallow, and leave the mouth relaxed as the hand moves away.
 if(act.sip)out[1]+=.171*fade(act.sip,.761,.983)-.044*act.tip*fade(act.sip,.761,.983)
 out[2]=clamp(.083+(act.warmth||0)+.075*(act.tip||0)+.07*sin(t*.933+s)+.05*cos(t*2.147+s)+
  (chat?.263*cue+.363*act.gesture+.359*(act.ack||0):seated?.241*act.gesture:.035))
 // Saccades lead the head. Limit the correction when somebody looks away.
 const focus=act.contactYaw??0
 const shift=t*(1.253+.256*sin(.931*s))+.211*sin(t*1.762+1.937*s)
 const k=Math.floor(shift),f=fade(frac(shift),0,.117)
 const step=(a)=>sin(a*2.316+s)*.473+sin(a*3.551+s*3.45)*.527
 const look=(step(k-1)*(1-f)+step(k)*f)*(chat?.041:.077)*(1-.572*(act.toFriend?.k||0))
 const free=1-.78*out[0]
 out[3]=clamp(focus+look+.223*act.gaze,-.163,.163)*free
 out[4]=clamp((act.contactPitch||0)+(act.dropEyes||0)*.791+.483*look+.051*act.nod,-.117,.117)*free
 if(act.reading){
  out[3]+=act.reading*(free*clamp(act.readYaw+.058*look,-.163,.163)-out[3])
  out[4]+=act.reading*(free*clamp(act.readPitch+.036*look,-.117,.117)-out[4])
 }
 out[5]=act.foldL??.51
 out[6]=act.foldR??.55
 out[7]=act.chest??act.breath??0
 return out
}
// Lip seam below the eye line in mm. These are fitted to each clothed
// scan's own bind pose, independently of the final scale of a performer.
const lips={artist:79.2,runner:69.86,visitor:71.52,stylist:64.98,reader:68.82,planner:80.18,
 dancer:73.76,teacher:68.87,courier:79,maker:63.96,designer:78.37,neighbour:73.9,journalist:71.93,host:72.41}
export function features(m,xyz,tri){
 const out={i:[],lid:[],jaw:[],smile:[],eye:[]}
 // Partition by actual face groups. No vertices on glasses or hair may move.
 const groups=new Uint8Array(m.vertices)
 let left=999,right=0,bottom=999,top=0,rear=999,front=0
 for(let g of m.groups){
  const kind=g.part==='skin'?1:g.part==='low-poly'?2:g.part.startsWith('eyelash')?3:g.part.startsWith('eyebrow')?4:0
  if(!kind)continue
  for(let j=g.first;j<g.first+g.count;j++){
   let i=tri[j],x=abs(xyz[i*3]),y=xyz[i*3+1],z=xyz[i*3+2]
   groups[i]=kind
   if(kind!==2)continue
   left=min(left,x);right=max(right,x);top=max(y,top);bottom=min(bottom,y)
   rear=min(rear,z);front=max(front,z)
  }
 }
 const X=(right+left)*.5,Y=(top+bottom)*.5,Z=(rear+front)*.5
 const lip=lips[m.id]*.001
 if(!lip||left<=0||left>=.024||Y<=1.42||Y>1.8)throw Error('Eye region '+m.id)
 for(let i=0;i<m.vertices;i++){
  let group=groups[i]
  if(!group)continue
  let px=xyz[3*i],x=abs(px),sgn=px>0?1:-1
  let y=xyz[3*i+1]-Y,z=xyz[3*i+2]-Z
  if(x>.083||y>.057||y<-.162||z<-.079)continue
  let blink=0,fall=0,brow=0,cheek=0,jaw=0,chin=0,mouth=0,eye=0
  const u=(x-X)/.0147
  const edge=fade(abs(u),1.429,.795)
  if(group===2){
   eye=1
   fall=-.00326
  }
  if((group===1||group===3)&&edge>0){
   let region=pulse(y,-.017,-.0068,.00492,.01431)*fade(z,-.012,.004)
   if(group===3)region=1
   const seam=-.0038+.00173*min(1.15,u*u)+.000437*u
   const above=y>-.00169
   const d=seam-y+(above?-.00056:.00043)
   blink=clamp(d,-.00921,.00318)*region*edge
   fall=(above?.000483:.000571)*edge*region
  }
  if(group===1||group===4){
   const h=group===4?1:pulse(y,-.0008,.012,.025,.049)*fade(z,-.011,.006)
   brow=h*fade(abs(u),2.43,.789)*(.00293-.000988*clamp(u))
  }
  if(group===1){
   const a=y+lip
   const corner=fade(x,.004,.022)*fade(x,.054,.021)*fade(abs(a),.039,.004)*fade(z,-.018,.016)
   cheek=.00304*corner
   mouth=.001318*corner*sgn
   const wt=fade(z,-.074,.016)*fade(x,.081,.029)*fade(a,-.078,-.037)
   // Damped opening of the mandible plus a little upper-lip lift.
   const low=fade(a,.0009,-.00243)
   jaw=wt*(-.00837*low+.001365*(1-low)*fade(abs(a),.017,.004)*fade(x,.041,.018))
   chin=wt*low*(-.000972+.073*a)
  }
  if(abs(blink)+abs(fall)+abs(brow)+abs(cheek)+abs(jaw)+abs(eye)<.000001)continue
  out.i.push(i);out.lid.push(0,blink,fall);out.jaw.push(0,jaw,chin)
  out.smile.push(mouth,cheek+brow,.32*brow-.199*cheek)
  out.eye.push(eye)
 }
 return out
}
