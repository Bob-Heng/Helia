import {onPier} from '../../transport/ferries/bayline.js'
import {axisM} from './delta.js'
import {indexPlaces} from './placeIndex.js'
import records from '../../../content/world/places.json' with {type:'json'}
import lines from '../../../content/world/metro.json' with {type:'json'}

export const {places, metroIds, metroNames, findPlace} = indexPlaces(records, lines.M1)

// The editable model shares the film layout. Some later destinations only
// exist in the visitor world and would leave cameras in empty space here.
export function modelPlaces(){return places.filter(p=>!p.visitorOnly)}

export const areas=[
 [0,'全域',27,-196,2230,1545],
 [1,'中央岛',0,0,742,749],
 [2,'西埠',-696,-18,732,874],
 [3,'北岸',20,-666,1298,608],
 [4,'东洲',743,-69,758,819],
 [5,'芦湾',754,320,724,494]
]
export function sector(x,z){
 if(x>378&&z>161||z>406&&x>348)return 5
 if(x>379&&z>-443)return 4
 if(z<-369&&x>-575)return 3
 if(x<-371)return 2
 return 1
}
export function stationAt(x){
 return axisM.reduce((k,n,i)=>Math.abs(n-x)<Math.abs(axisM[k]-x)?i:k,0)
}
export function districtName(x,z,y){
 if(y===95)return '镜湾 · 海上音台'
 if(x>1005&&z> -117&&z< -96)return y>5.97?'潮候台 · 观潮层':y>.12?'潮候台 · 楼梯':'泊月津 · 潮候台'
 if(y===0){
  if(x>742&&x<766&&z>300&&z<337)return '芦湾 · 测候所'
  if(x> -658.6&&x< -594.36&&z>89.673&&z<109.234)return '西埠 · 帆鱼市'
  if(x> -733.41&&x< -645.632&&z>127.38&&z<156.731)return x< -681.87?'西埠 · 木舟教室':'西埠 · 下水栈桥'
  if(x>804&&x<841&&z>75&&z<106)return '泊月津 · 春水染坊'
  if(x>821&&x<832.12&&z>210.667&&z<228.252)return '芦湾 · 苇窗'
  const pier=onPier(x,z)
  if(pier)return pier.name
  if(Math.abs(x+629.84)<6.7&&Math.abs(z+69.523)<5.37)return '西埠 · 六号车咖啡'
 }
 if(y===24.8)return '新芽 · 康复花园'
 if(y===64)return '穹顶图书馆 · 星图阅览厅'
 if(y===28)return '百货南座 · 四季菜园'
 if(y===-29)return metroNames[stationAt(x)]+'站'
 if(y===6&&x>700)return '芦湾 · 鸥亭'
 if(y<=-5)return null
 switch(sector(x,z)){
 case 2:return Math.hypot(x+619,z-259)<53?'七号粮仓':y>6?'西埠 · 百草廊':z<-178?'西埠 · 仓街':z<-47?'西埠 · 港口长堤':z>186?'西埠 · 南岸':z>91?'西埠 · 南船坞':'西埠'
 case 3:return z<-669&&Math.abs(x)<136?'光穹枢纽':((x-439)/57)**2+((z+611)/87)**2<1?'榆林运动场':x>249?'北岸 · 榆林社区':x<-210?'北岸 · 潮防公园':'北岸商务区'
 case 4:return x>780&&z< -91?'泊月灯街':x>780&&z< -26?'水巷花市':x>780?'东洲 · 泊月津':z>12?'东洲 · 会展滨水':'东洲 · 博览会'
 case 5:return x<692?'庭兰试验田':x>961?'盐生植物馆':'芦湾湿地'
 }
 if(y===0){
  if(x>93.8&&x<128.2&&z>-118.2&&z<-80)return '琥珀环庭'
  if((x+182.752)**2+(z+104.323)**2<83.5)return '造物工场 · 机车转盘'
  if(x< -34&&x>-222&&z<-98&&z> -183){
   if(x< -93&&x> -101&&z< -151&&z> -173)return '轮机工场 · 飞轮广场'
   if(x>-82&&z> -151)return '美术工场'
   if(x>-144&&x< -96&&z> -143-(x+101)*.35)return '北仓'
   return '造物工场'
  }
  if((x+53)**2+(z-94)**2<390)return '千叶咖啡'
 }
 if(y===0&&z>96&&z<191){
  if(x<-37&&x>-185)return '榕屿里'
  if(x>37&&x<267)return '东栈 · 百货街'
 }
 if(y===0&&z<-82&&z>-201&&x>91&&x<190)return '瑞湾中心'
 return null
}
