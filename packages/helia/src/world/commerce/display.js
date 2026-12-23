import {V,P,polar,samples,rng,cream,tint,pi,tau,cos,sin,mix,abs,min,max,round,floor,clamp} from '../../core/geo.js'
const bronze=0xb48553,ink=0x252b2a,ivory=0xf4e2c0,lacquer=0x7f2c21,walnut=0x65412d,oak=0xb58051,celadon=0xa2cab0,pale=0xf1d5a8
export function shopType(style,index,kind,height,indoor){
 if(indoor||height<4.6)return ''
 if(index===33)return '影社'
 if(kind===1)return [48,74,22].includes(index)?'糕团':index===87||index===7||index===52?'柠檬塔':'面包'
 if(kind===6)return '时果'
 if([0,16,73,29,86,10].includes(index))return '煎茶'
 if(index===17||index===38)return '手冲'
 if([5,20,46,78,18].includes(index))return '绸缎'
 if(index===21||index===54||index===79)return '乐器'
 if([3,65,80].includes(index))return '新书'
 if(index===23||index===50)return '胶片'
 if(index===12||index===61)return '腕表'
 if(index===27||index===57||index===70)return '陶艺'
 return ''
}
// Front displays share a 0.78 × 0.46 m counter module. Turned profiles include rims,
// foot rings and a hollow mouth so that the pots read from upper storeys as well.
function turn(g,x,z,y,points,col,k=0,n=16){
 g.grid(n,points.length-1,(u,v,i,j)=>{let [h,r]=points[j];return V(x+cos(u*tau)*r,y+h,z+sin(u*tau)*r)},(u,v,i,j)=>tint(col,points[j][2]||1),k,true)
}
function plate(g,x,y,z,r=.117,col=ivory){
 turn(g,x,z,y,[[0,.5*r],[.006,.53*r],[.014,.82*r],[.028,r],[.031,.99*r],[.013,.56*r],[.011,.001]],col,0,14)
 g.ring(x,y+.028,z,r,.0026,bronze,6,14,1,4)
}
function tea(g){
 g.box(0,.021,0,.724,.042,.417,walnut,4)
 for(let t of [-1,1])g.box(0,.053,.202*t,.73,.036,.021,bronze,6)
 for(let i=-7;i<=7;i++)g.box(i*.045,.048,0,.034,.012,.383,oak,4)
 plate(g,-.176,.053,0,.145,ink)
 turn(g,-.176,0,.071,[[0,.055],[.017,.056],[.039,.098],[.084,.115],[.118,.104],[.134,.072],[.159,.076],[.16,.064]],0x426c63)
 turn(g,-.176,0,.232,[[0,.08],[.013,.079],[.026,.022],[.04,.011],[.048,.021],[.055,.003]],celadon)
 g.ring(-.176,.233,0,.077,.0037,bronze,6,16)
 g.tube(samples(16,u=>V(-.162,.186+.18*sin(pi*u),.103*cos(pi*u))),.009,oak,4,6)
 g.tube([V(-.095,.136,0),V(-.052,.142,0),V(-.029,.166,0),V(-.018,.195,0),V(.007,.212,0)],t=>.031-.014*t,0x426c63,0,10)
 for(let s of [-1,1]){
  let x=s<0?.124:.213,z=.089*s
  plate(g,x,.054,z,.09)
  turn(g,x,z,.071,[[0,.03],[.006,.028],[.028,.048],[.058,.059],[.073,.058],[.074,.053],[.067,.05]],celadon)
  g.cyl(x,.136,z,.052,.004,0x884c16,6,12)
  g.ring(x,.143,z,.057,.0025,bronze,6,12,1,4)
 }
}
function coffee(g){
 g.box(0,.011,0,.739,.022,.413,0x9c7650,4)
 turn(g,-.174,-.036,.022,[[0,.122],[.025,.117],[.056,.111],[.158,.079],[.167,.08],[.212,.051],[.229,.042],[.24,.042]],0x6a7675,6,14)
 g.tube([V(-.099,.115,-.03),V(-.04,.114,-.042),V(.006,.149,-.063),V(.018,.224,-.073),V(.047,.244,-.088)],v=>.014-.006*v,bronze,6,7)
 g.tube(samples(10,u=>V(-.238-.104*sin(pi*u),.122-.078*cos(pi*u),-.036)),.013,walnut,4,7)
 turn(g,-.174,-.036,.263,[[0,.048],[.012,.049],[.016,.016],[.038,.025],[.047,.016]],walnut)
 plate(g,.126,.023,.076)
 turn(g,.126,.076,.038,[[0,.04],[.012,.042],[.027,.057],[.066,.072],[.089,.074],[.09,.069],[.078,.067]],0xf3e7d1)
 g.tube(samples(9,u=>V(.187+.038*sin(pi*u),.092-.028*cos(pi*u),.069)),.008,ivory,0,6)
 g.cyl(.126,.119,.076,.067,.003,0x91461e,0,15)
 for(let j=0;j<4;j++)g.band(.136,.121,.076,.007+.009*j,.011+.009*j,cream,0,13,.6,tau-.7)
 for(let j=0;j<2;j++){
  let x=.137+.117*j,h=.131+j*.06
  g.cyl(x,h*.5+.022,-.085,.048,h,j?ink:lacquer,6,12)
  g.cyl(x,.031+h,-.085,.049,.018,bronze,6,12)
  g.box(x,.066+h*.27,-.037,.053,.061,.006,pale,28)
 }
}
function fruitCrate(g){
 const r=rng(7617)
 g.box(0,.021,0,.764,.042,.444,oak,4)
 for(let s of [-1,1]){
  for(let y of [.048,.117])g.box(0,y,s*.216,.759,.051,.016,0xad7546,4)
  g.box(s*.372,.085,0,.016,.17,.449,walnut,4)
  for(let a of [-1,1])g.box(s*.339,.092,a*.193,.046,.184,.046,oak,4)
 }
 for(let k=0;k<2;k++)for(let i=0;i<6-k;i++)for(let j=0;j<3-k;j++){
  const x=(i-(5-k)*.5)*.111+r(-.009,.009),y=.104+k*.085+r(-.009,.009),z=(j-1+k*.5)*.113
  g.ball(x,y,z,.057,.051,.059,tint([0xf39221,0xe67716,0xffb536][i%3],r(.86,1.09)),0,8,5)
  let p=V(x,y+.05,z),b=r(-1,1)
  g.rod(p,P(p,.006,.017,.002),.004,walnut,0,4)
  g.quad(p,P(p,.035,.011,-.011),P(p,.071,.012*b,.003),P(p,.028,.009,.02),0x527638,9)
 }
 g.box(-.194,.122,.226,.141,.074,.006,pale,28)
}
function pastry(g,kind){
 const r=rng(kind*232+121)
 if(!kind){
  g.cyl(0,.044,0,.211,.088,oak,4,23)
  for(let j=0;j<3;j++)g.ring(0,.032+j*.026,0,.212,.0064,0xc48d47,4,24)
  g.cyl(0,.09,0,.209,.005,ivory,0,23)
  for(let n=0;n<7;n++){
   let x=n===0?0:.132*cos(n*pi/3),z=n===0?0:.132*sin(n*pi/3)
   turn(g,x,z,.089,[[0,.049],[.019,.057],[.042,.054],[.063,.038],[.071,.003]],0xd08b3f,0,11)
   g.ball(x,.158,z,.018,.005,.018,0xae2915,0,7,3)
   for(let t=0;t<8;t++){
    let a=t*pi*.25
    g.rod(V(x+.053*cos(a),.129,z+.053*sin(a)),V(x+.027*cos(a),.156,z+.027*sin(a)),.0035,pale,0,4)
   }
  }
  for(let i of [-1,1]){
   g.box(i*.292,.049,0,.146,.098,.289,i>0?lacquer:0xb28a58,28)
   g.box(i*.292,.101,0,.149,.018,.292,bronze,6);g.box(i*.292,.112,0,.04,.008,.292,ivory,28)
  }
 }else if(kind===1){
  g.box(0,.027,0,.741,.054,.44,0xa66c3c,4)
  g.box(0,.058,0,.712,.009,.419,pale,28)
  for(let i=-2;i<=2;i++){
   let x=i*.137
   for(let j of [-1,1]){
    let z=.097*j
    g.ball(x,.104,z,.063,.052,.087,tint(j>0?0xd28b44:0xb76f29,r(.85,1.13)),0,10,6)
    for(let t=-1;t<=1;t++)g.box(x,.155-abs(t)*.008,z+t*.039,.068,.009,.014,cream,0,.37)
   }
  }
 }else{
  for(let i=-1;i<=1;i++){
   let x=i*.226,z=.062*cos(3.14*i),a=.15-.059*abs(i)
   turn(g,x,z,0,[[0,.063],[.013,.061],[.018,.022],[a-.015,.014],[a,.105],[a+.017,.105],[a+.021,.004]],ivory,0,15)
   turn(g,x,z,a+.021,[[0,.066],[.029,.079],[.059,.086],[.062,.081],[.048,.073]],0xd59446,0,15)
   g.cyl(x,a+.073,z,.076,.014,i===1?0xb63c24:0xf8bf3b,0,16)
   for(let j=0;j<9;j++)g.ball(x+.049*sin(.697*j),a+.085,z+.049*cos(.697*j),.019,.02,.019,ivory,0,6,4)
   g.ball(x,a+.099,z,.029,.025,.029,i===1?0xef9b28:lacquer,0,7,4)
  }
 }
}
function silk(g){
 const colors=[0x506c61,0xcb8952,0xe8d39f,0x803f37,0x304551,0xb78047,0x682e3d]
 g.box(0,.022,0,.699,.044,.433,walnut,4)
 for(let x of [-.325,.325])g.rod(V(x,.046,-.03),V(x,1.03,-.03),.013,bronze,6,8)
 g.rod(V(-.352,.98,-.031),V(.352,.98,-.031),.016,bronze,6,8)
 for(let j=0;j<3;j++){
  let x=(j-1)*.202
  const pt=(u,v,d=0)=>V(x+(u-.5)*.178+.013*sin(8*v+j),.992-(.64-.083*cos(3.14*j)+.018*sin(u*pi))*v,.005+.099*v*v+.022*cos(u*tau)*sin(pi*v)+d)
  g.grid(12,10,(u,v)=>pt(u,v),colors[2*j],28)
  for(let u of [.046,.953])g.grid(1,10,(s,v)=>pt(u+.026*s,v,.0014),bronze,28)
  for(let y of [.84,.916,.931])g.grid(12,1,(u,v)=>pt(u,y+.016*v,.003),ivory,28)
  for(let i=0;i<9;i++){
   let p=pt(i/9,1)
   g.rod(p,P(p,.003,-.037,0),.0036,colors[2*j],28,4)
  }
 }
 for(let i=0;i<3;i++){
  let y=i*.066+.08
  g.box(.074,y,.013,.41,.053,.271,colors[1+i*2],28,.05*cos(i))
  g.rod(V(-.13,y,.147),V(.273,y,.147),.026,colors[1+i*2],28,9)
 }
}
function ceramic(g){
 const cols=[0xbfd5c7,0x4c746e,0x31565f]
 for(let j=-1;j<=1;j++){
  let x=j*.238,z=.054*cos(2.3*j),i=j+1,k=[.009,.15,.21][i]
  g.cyl(x,k*.5,z,.104,k,0x997044,4,13)
  if(i===1){
   turn(g,x,z,k,[[0,.052],[.018,.049],[.14,.093],[.205,.104],[.243,.098],[.299,.056],[.442,.031],[.469,.044],[.474,.042],[.474,.033],[.453,.029],[.388,.027,.31]],cols[i],0,24)
   g.ring(x,k+.473,z,.041,.003,bronze,6,22)
  }else{
   turn(g,x,z,k,[[0,.048],[.011,.045],[.067,.104],[.126,.107],[.167,.09],[.192,.05],[.203,.066],[.219,.06],[.22,.053],[.183,.049,.53],[.17,.003,.14]],cols[i],0,21)
   for(let h of [.073,.08,.109,.149])g.ring(x,k+h,z,h>.137?.099:.106,.004,0xdeb771,6,22)
  }
 }
}
function watch(g){
 g.box(0,.046,0,.684,.093,.403,0x363333,28)
 g.box(0,.09,0,.684,.009,.409,bronze,6)
 for(let j=-1;j<=1;j++){
  let x=.206*j,z=.035*cos(pi*j),h=.21-.042*abs(j)
  g.box(x,.102,z,.163,.016,.16,ink,28)
  g.box(x,.124+h*.5,z,.019,h,.019,bronze,6)
  let p=V(x,h+.089,z+.032)
  g.tube(samples(28,t=>P(p,0,.09*sin(t*tau),.084*cos(t*tau))),.015,j?0x593c2d:0x2c3533,28,8,true)
  g.rod(P(p,0,0,.071),P(p,0,0,.12),.047,bronze,6,22)
  g.tube(samples(24,t=>P(p,.046*cos(tau*t),.046*sin(tau*t),.12)),.004,bronze,6,6,true)
  g.grid(18,1,(u,v)=>P(p,.046*cos(tau*u)*v,.046*sin(tau*u)*v,.119),j===1?0x162f32:ivory,0,true)
  for(let i=0;i<12;i++)g.rod(P(p,.032*cos(pi*i/6),.032*sin(pi*i/6),.122),P(p,.041*cos(pi*i/6),.041*sin(pi*i/6),.122),.0012,bronze,6,4)
  for(let i of [1,5])g.rod(P(p,0,0,.123),P(p,.034*cos(pi*i/6),.034*sin(pi*i/6),.124),.0021,lacquer,6,4)
 }
}
function camera(g){
 for(let i of [-1,1]){
  const x=i*.175,h=i===1?.13:.021
  g.box(x,h*.5,0,.292,h,.358,walnut,4)
  g.box(x,h+.076,-.023,.256,.151,.123,ink,28)
  g.box(x,h+.151,-.023,.261,.038,.129,i===1?bronze:0x929a99,6)
  g.box(x-.055,h+.175,-.017,.071,.065,.084,ink,6)
  g.cyl(x+.074,h+.186,-.036,.029,.036,0x696762,6,13)
  for(let j=0;j<5;j++){
   const r=[.076,.061,.065,.067,.064][j],d=.042+.026*j
   g.rod(V(x,h+.071,d-.007),V(x,h+.071,d+.02),r,j===1?bronze:ink,6,18)
   g.tube(samples(18,t=>V(x+r*cos(tau*t),h+.072+r*sin(tau*t),d+.017)),.004,0x848584,6,5,true)
  }
  g.ball(x,h+.072,.149,.058,.058,.022,0x344957,6,14,6)
  g.ball(x+.019,h+.099,.167,.006,.006,.003,0xc2deff,0,8,4)
 }
}
function strings(g){
 g.box(0,.02,0,.641,.04,.392,walnut,4)
 for(let j of [-1,1]){
  let x=j*.145,z=-j*.063
  g.rod(V(x,.029,z-.032),V(x,.51,z-.032),.013,bronze,6,7)
  const p=(u,v)=>{let t=tau*u,waist=.085-.023*cos(t*4);return V(x+waist*cos(t),.248+.181*sin(t),z+v*.064)}
  g.grid(32,1,p,0x743518,4,true)
  g.grid(32,1,(u,v)=>{let q=p(u,1);return V(mix(x,q.x,v),mix(.248,q.y,v),q.z+.007*(1-v))},0xbc6726,4,true)
  g.box(x,.462,z+.061,.048,.388,.024,ink,4)
  g.box(x,.647,z+.052,.061,.081,.046,oak,4)
  g.box(x,.193,z+.071,.034,.111,.024,walnut,4)
  g.box(x,.247,z+.085,.085,.02,.016,ivory,4)
  for(let s of [-1,1]){
   g.tube(samples(14,t=>V(x+s*(.048+.012*cos(pi*t)),.252+.067*cos(pi*t),z+.072)),.004,walnut,4,4)
   for(let i of [0,1])g.rod(V(x+s*(i*.009+.006),.14,z+.094),V(x+s*(i*.009+.006),.64,z+.081),.0016,pale,6,4)
   for(let k of [0,1])g.ball(x+.039*s,.642+k*.035,z+.05,.016,.011,.011,walnut,4,7,4)
  }
 }
}
export function specialtyStock(w){
 const goods={'绸缎':silk,'陶艺':ceramic,'手冲':coffee,'煎茶':tea,'时果':fruitCrate,'糕团':g=>pastry(g,0),'面包':g=>pastry(g,1),'柠檬塔':g=>pastry(g,2),'胶片':camera,'乐器':strings,'腕表':watch}
 for(let [name,build] of Object.entries(goods))w.template('橱窗 · '+name,build)
}
