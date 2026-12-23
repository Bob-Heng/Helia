import {bayAt} from '../../transport/rail/stationMap.js'
import {espalier,groveInCourt} from '../landscape/espalier.js'
import {courtTones} from '../streets/courtcraft.js'
import {boutique} from './shops.js'
import {mLink,lightwell,windingLink} from '../../transport/walking/below.js'
import {V,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt} from '../../core/geo.js'
import {nodes,wells,mLinks,mNodes,gate,carNodes} from '../layout/plan.js'
import {lift} from '../architecture/architecture.js'
const stores=[
 ['植间书店|LEAF BOOKS','#244242',0x538970],['一 粟 面 包|GRAIN BAKERY','#9e4827',0xed9d5a],['风 物 馆|HELIA DESIGN','#0b5956',0x93c0ad],['邻里药房|PHARMACY  +','#19775f',0x71baa2],['青禾生鲜|FRESH & LOCAL','#517036',0x8cc751],
 ['浮 光 茶 室|GLOW TEA','#614237',0xc98154],['暖 屿 食 堂|WARM KITCHEN','#aa4a38',0xc67c48],['港湾花店|BAY FLORIST','#8e4960',0xce8689],['城市便民站|CITY SERVICE','#21526d',0x76a0bd],['修 补 社|REPAIR CAFÉ','#194c4c',0x5fa797],['天 光 画 廊|LUX GALLERY','#ae5d22',0xffbf69],['泊 岸 便 利|PORT MART','#38344c',0xa08d77]
]
function court(w,x,z,i){
 const code=['西','东','西北','东北'][i]+'庭'
 w.rect(-5,x,z,48,44)
 w.chunk('concourse',code+' · 四季下沉花园',g=>{
  g.box(x,-5.19,z,48.064,.36,44,[0xe7d6b0,0xcbb9a1,0xb69b8a,0xdcccb5][i],[3,22,24,23][i])
  g.cyl(x,-5.007,z,8.94,.042,[0xbfcfbd,0x906149,0xb88157,0x746858][i],[3,4,22,23][i],50)
  for(let r of [5.37,8.47])g.band(x,-4.97,z,r,r+.19,brass,6,46)
  for(let s of [-1,1]){
   let zz=z+s*22
   for(let j of [-1,1]){
    let xx=x+j*14.75
    g.box(xx,-2.52,zz+s*.17,18.5,5.13,.37,0xc6ac85,13)
    g.box(xx,.13,zz,18.5,.37,.43,white)
    g.box(xx,1.11,zz,18.5,.12,.12,brass,6)
    for(let n=-4;n<=4;n++)g.box(xx+n*2,.65,zz,.071,1.06,.09,teal)
    for(let k=0;k<3;k++){
     let f=k*1.08
     g.box(xx,-4.5+f,zz-s*(3.5-f),18.5,.96,6.9-2*f,cream,13)
     g.box(xx,-3.98+f,zz-s*(6.14-2*f),18.3,.14,1.47,pine,2)
     for(let l=-4;l<=4;l++)w.instance('concourse','shrub',xx+l*1.96,-3.94+f,zz-s*(6.14-2*f),1.15,l,{dist:126})
    }
    w.block(-5,xx,zz-s*3.5,9.19,3.5)
    for(let m=-1;m<=1;m++){
     let xx1=xx+m*6
     w.instance('concourse','tree'+((m+4+i)%4),xx1,-1.69,zz-s*1.16,.89,m)
    }
   }
   const a=x+s*24
   for(let j of [-1,1]){
    let zj=z+j*15
    g.box(a+s*.22,-2.54,zj,.48,5.21,14,0xe2d5ac,13)
    for(let k=0;k<9;k++)g.box(a-s*.14,-2.51,zj+(k-4)*1.51,.38,5,.22,wood,4)
   }
   g.box(a,-.45,z,.36,1.1,16,white)
   g.box(a,1.13,z,.11,.14,44,brass,6)
   g.box(a,.18,z,.44,.29,44,white)
   for(let j=-10;j<=10;j++)g.box(a,.64,z+2*j,.11,.84,.07,teal)
   let to=nodes.find(n=>n.x===x+s*72&&n.z===z)
   if(!w.visitor)g.way({title:to.name,sub:to.en,dir:'up',code:to.code,tone:'ink'},a-s*.263,-1.41,z,4.126,.711,pi*s*.5)
   for(let j=0;j<30;j++){
    let d=10+(j+.5)*.4,top=-5+(j+1)/6
    g.box(x,(top-5.12)/2,z+s*d,11,top+5.12,.407,tint(courtTones[i][0],.953+.039*cos(.964*j)),i===2?22:i===3?23:3)
    g.box(x,top+.012,z+s*(d-.166),10.84,.022,j===0||j===29?.079:.032,courtTones[i][1],6)
   }
   for(let j of [-1,0,1]){
    let p=V(x+j*5.23,-4.05,z+s*10),q=V(x+j*5.23,.95,z+s*22)
    g.rod(p,q,.055,courtTones[i][2],6,12)
    for(let m=0;m<=6;m++){
     let e=lerp(p,q,m/6);g.rod(P(e,0,-.92,0),e,.054,steel,6,6)
    }
    if(j!==0){
     g.box(x+j*5.87,-2.44,z+s*16,.806,4.96,12.021,white,13)
     w.block(-5,x+j*5.8,z+s*16,.42,6)
    }
   }
   for(let j of [-1,1]){
    const a=x+j*15,b=z+s*9.8
    g.cyl(a,-4.58,b,3,.83,white,0,30,3.48)
    g.cyl(a,-4.12,b,3.29,.19,0x4f8a51,2,30)
    g.ring(a,-4.36,b,3.39,.129,wood,4,30)
    groveInCourt(w,a,b,i,s,j)
    w.block(-5,a,b,3.45)
    for(let h=0;h<6;h++){
     let pt=polar(V(a,0,b),2.18,tau*h/6)
     w.instance('concourse','flowers',pt.x,-4,pt.z,1.02,h,{dist:132})
    }
   }
   lightwell(w,g,x,z,i,s)
   for(let j of [-1,1]){
    let p=V(x+s*9.5,-5,z+j*5.79)
    w.instance('concourse','bench',p.x,-5,p.z,1,j>0?pi:0)
    w.block(-5,p.x,p.z,1.33,.37)
   }
   for(let j of [-1,1]){
    let xx=x+j*5.42
    g.cyl(xx,1.85,zz,.19,3.78,white,0,8)
    w.block(0,xx,zz,.3)
   }
   g.tube(samples(22,t=>V(x+11.6*(t-.5),3.76+sin(pi*t)*.9,zz)),.16,white,0,7)
   let along={code:'M',title:z>0?'地下街 · 地铁':'地下街',sub:z>0?'Shops & Metro':'Shops',dir:'down',tone:'ink'}
   let out={title:code,sub:i===0?'West Court':i===1?'East Court':i===2?'Northwest Court':'Northeast Court',code:'G',dir:'up',tone:'exit'}
   g.way(along,x,3.275,zz,4.245,.719,s<0?pi:0,out)
   for(let v of [-1,1])g.rod(V(x+1.667*v,3.626,zz),V(x+1.667*v,4.553,zz),.027,steel,6,7)
  }
 })
}
function storefront(g,p,a,width,index){
 const i=index%stores.length
 const brand=[18,1,38,75,16,7,0,31,46,30,25,69][i]
 const {w}=g
 boutique(w,g,p,a,width,brand,{height:3.966,indoor:true,layer:'concourse',style:'media',local:true})
 const map=(u,y,z)=>P(p,u*cos(a)-z*sin(a),y,u*sin(a)+z*cos(a))
 const metal=i%3===0?0x8a784e:i%3===1?0x5c654d:0x884e2f
 for(let s of [-1,1]){
  let x=(width*.5-.176)*s
  g.rod(map(x,0,.23),map(x,2.93,.23),.072,metal,6,7)
  for(let j=0;j<3;j++){
   let v=map(x,.26+j*.083,.26)
   g.cyl(v.x,v.y,v.z,.142,.057,0xc6996c,6,8)
  }
 }
 for(let j=0;j<4;j++){
  let q=map(0,3.783-j*.063,.446)
  g.box(q.x,q.y,q.z,width-.11,.04,.053,metal,6,a)
 }
}
function gallery(w,a,b,j){
 if(mLink(w,a,b))return
 let dx=+(b.x!==a.x),dz=1-dx,t=dx?0:pi/2
 let f=(v,l,h=0)=>V((a.x+b.x)/2+v*dx-l*dz,-5+h,(a.z+b.z)/2+v*dz+l*dx)
 let split=dx&&abs((a.x+b.x)*.5)===144&&abs(a.z)===72
 let spans=split?[[-53,-24],[24,53]]:[[-53,53]]
 for(let [start,end] of spans){
  let c=(start+end)*.5,len=end-start,p=f(c,0)
  w.rect(-5,p.x,p.z,dx?len+.24:15.56,dx?15.56:len+.24)
  const box=(g,v,l,h,w,d,y,col,k=0)=>{
   let o=f(v,l,h);g.box(o.x,o.y,o.z,w,y,d,col,k,t)
  }
  w.chunk('concourse','地下街 '+a.code+' – '+b.code,g=>{
   box(g,c,0,-.21,len,16,.42,0xe0d5bf,3)
   box(g,c,0,.012,len,2.76,.018,0xb9cdba,3)
   for(let s of [-1,1]){
    box(g,c,s*1.4,.023,len,.109,.024,brass,6)
    box(g,c,s*5.49,.02,len,.42,.024,0xa17a4e,3)
    for(let d=start;d<end-.1;d+=len/round(len/9)){
     let width=len/round(len/9)
     if(w.visitor&&dx&&a.z===72&&bayAt(f(d+width/2,0).x,72))continue
     if(a.id===6&&b.id===7&&s<0){
      // The shop stops where the Ambre lobby wall begins.
      const west=f(d,0).x,east=west+width
      if(east>94&&west<128){
       if(west<94){
        // The last three metres turn into the jamb of the atrium entrance.
        const e=94.029-west
        g.box(west+e/2,-3.077,-80.121,e,3.865,.284,0x593c2e,4)
        for(let z=west+.067;z<94.01;z+=.143)g.box(z,-3.064,-79.937,.053,3.822,.114,0xaf8456,6)
        g.box(west+e/2,-4.824,-79.86,e,.358,.106,0x322820,23)
        g.box(west+e/2,-4.605,-79.842,e,.029,.106,0xefcc96,27)
       }
       continue
      }
     }
     const idx=j*7+round((d-start)/width)+(s>0?1:4)+(c<0?2:6)
     storefront(g,f(d+width/2,8*s),s>0?t+pi:t,width,idx)
     let q=f(d,6.77*s)
     g.cyl(q.x,-3.18,q.z,.212,3.63,white,0,7,.28)
     g.cyl(q.x,-1.49,q.z,.3,.78,white,0,8,.78)
     g.cyl(q.x,-4.79,q.z,.38,.42,brass,6,9,.31)
     w.block(-5,q.x,q.z,.32)
    }
   }
   for(let d=start+12;d<end-3;d+=22){
    let s=j%2?1:-1,o=f(d,4.46*s)
    if(w.visitor&&dx&&a.z===72&&bayAt(o.x,o.z,2.46))continue
    w.instance('concourse','bench',o.x,-5,o.z,1,-t+(s>0?pi:0))
    w.block(-5,o.x,o.z,dx?1.33:.4,dx?.4:1.33)
    for(let k of [-1,1]){
     let q=f(d+2*k,4.46*s)
     g.cyl(q.x,-4.6,q.z,.43,.81,teal,0,10,.62)
     w.instance('concourse','shrub',q.x,-4.2,q.z,.76,d)
     w.block(-5,q.x,q.z,.59)
    }
   }
  },{dist:166})
  w.chunk('concourse','廊顶 · 吊牌',g=>{
   box(g,c,0,4.11,len,20,.31,0x43605e,15)
   for(let s of [-1,1]){
    box(g,c,s*2.9,3.93,len,.46,.09,0xffedb7,5)
    box(g,c,s*5.86,3.9,len,.16,.14,0x9affee,5)
    for(let i=0;i<4;i++)box(g,c,s*(3.4+.45*i),3.86,len,.19,.21,wood,4)
   }
   for(let d=start+2;d<end;d+=4)box(g,d,0,3.91,.12,16,.11,cream)
   if(!w.visitor)for(let s of [-1,1]){
    let d=c+s*len*.31,q=f(d,0,3.31)
    if(split&&s*(start+end)>0)continue
    if(w.visitor&&dx&&a.z===72&&bayAt(q.x,q.z))continue
    for(let v of [-1,1])box(g,d,v*1.511,3.796,.044,.042,.417,steel,6)
    let info=n=>({code:n.code,title:n.name,sub:n.en,tone:'ink',dir:'up'})
    g.way(info(b),q.x,q.y,q.z,3.946,.689,t+pi/2,info(a))
   }
  },{cover:true,dist:184})
 }
}
function lower(w,n){
 let {name,x,z,code,en,id}=n
 w.rect(-5,x,z,38,38)
 w.block(-5,x,z,5.9)
 w.chunk('concourse',code+' · 商业层',g=>{
  g.box(x,-5.21,z,38,.42,38,0xd8d2c0,3)
  g.band(x,-4.98,z,7.5,10,0xb8cdb9,3)
  g.band(x,-4.967,z,9.83,10,brass,6)
  lift(g,x,z,-5,code,name,en)
  for(let j=0;j<4;j++){
   let a=j*pi/2,dx=round(sin(a)),dz=-round(cos(a))
   let at=(v,o)=>V(x+dx*o+v*cos(a),-5,z+dz*o+v*sin(a))
   const open=gate(n,(j+3)%4,mLinks)
   const adjacent=nodes.find(o=>o.x===x+144*dx&&o.z===z+144*dz)
   const returnBay=open&&adjacent&&!windingLink(n.id,adjacent.id)
   for(let s of [-1,1]){
    // The second phase removes a single shop bay. The grocer keeps
    // a narrow return at the threshold to the greenhouse lane.
    if(id===7&&w.visitor&&j===2&&s===-1)storefront(g,at(-10.404,19),a,4.798,7+12)
    else if(returnBay){
     // Recessed casings finish the end of the cross street's shop.
     // Keep its 2.2 m deep display clear of the next shop's window.
     storefront(g,at(14.643*s,19),a,8.714,j+id+s+12)
     const pilaster=(u,depth,h,wide,tall,th,c,k=6)=>{
      const b=at(s*u,depth)
      g.box(b.x,b.y+h,b.z,wide,tall,th,c,k,a)
     }
     pilaster(9.14,18.979,1.974,2.265,3.963,.171,0x51443b,4)
     for(let i=0;i<=11;i++)pilaster(8.176+.174*i,18.865,2.068,.113,3.767,.103,i%3?0x9b734a:0xb58051,4)
     pilaster(9.14,18.828,.072,2.253,.135,.137,0x966b48)
     for(let v of [8.071,10.231])pilaster(v,18.839,1.951,.042,3.832,.057,0xffda95,27)
    }else storefront(g,at(13.5*s,19),a,11,j+id+s+12)
    let q=at(11*s,11)
    g.cyl(q.x,-3,q.z,.54,4,white,0,11,.73)
    g.cyl(q.x,-4.58,q.z,1.48,.84,wood,4,14)
    w.block(-5,q.x,q.z,1.48)
    for(let i=0;i<4;i++){
     let p=polar(q,1,i*pi/2)
     w.instance('concourse','shrub',p.x,-4.16,p.z,.73,i,{dist:90})
    }
   }
   if(!gate(n,(j+3)%4,mLinks)){
    for(let s of [-1,1])storefront(g,at(4*s,19),a,8,id+j+s+5)
   }
   let pier=w.visitor?16.412:12,p=at(0,pier)
   if(w.visitor||!gate(n,(j+3)%4,mLinks))continue
   const to=z===72?{code:'M1',station:'0'+(id-6),title:'潮汐线',sub:'Tide Line',tone:'rail',icon:'lift'}:
    {code:'G',title:carNodes.includes(id)?'公园 · 停车场':'公园',sub:carNodes.includes(id)?'Park & Parking':'Park',tone:'exit',icon:'lift'}
   g.way(to,p.x,-1.72,p.z,3.684,.635,a+pi)
   for(let s of [-1,1]){let q=at(1.376*s,pier);g.rod(P(q,0,3.58,0),P(q,0,4,0),.026,brass,6,5)}
  }
 },{dist:187})
 w.chunk('concourse',code+' · 商厅天花',g=>{
  g.box(x,-.84,z,42,.44,42,0x605848,15)
  for(let r of [7,10,13,16]){
   g.ring(x,-1.167,z,r,.127,0xffdf96,5,48)
   g.ring(x,-1.071,z,r+.37,.19,wood,4,48)
  }
 },{cover:true,dist:160})
}
export function arcade(w){
 w.passages=[]
 espalier(w)
 wells.forEach(([x,z],i)=>court(w,x,z,i))
 for(let i of mNodes)lower(w,nodes[i])
 mLinks.forEach(([a,b],i)=>gallery(w,nodes[a],nodes[b],i))
}
