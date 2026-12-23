// One swatch per resident, in linear RGB. Keep wool and cotton highlights,
// contrast stitching and darker bottoms from the source textures.
const garments=[
 [.77,.843,.942],[.118,.314,.293],[.916,.504,.204],[.817,.723,.582],
 [.38,.518,.639],[.651,.284,.164],[.317,.188,.241],[.661,.738,.49],
 [.351,.459,.406],[.188,.227,.316],[.937,.838,.696],[.147,.198,.202],
 [.519,.595,.762],[.827,.645,.507],[.792,.735,.637],[.178,.308,.494]
]
const tailoring={
 68:7,84:10,152:5,648:4,1565:6,1581:2,1856:2,1841:8,1865:13,1886:5,
 1890:11,2384:15,2396:13,3219:9,3241:1,3242:2,3429:1,3430:4,3726:3,3727:6,3781:14
}
export function swatch(id){
 const k=tailoring[id]??((Math.imul(1342170793,id+61787)>>>24)&15)
 return garments[k]
}
// Linear-light value, saturation, swatch coverage and PBR roughness.
// Shared by the viewer and the interchange model, matching film/fibres.py.
export function fabric(part){
 if(part==='knit')return [1.09,.112,.943,.782]
 if(part.startsWith('toigo_female_suit'))return [1.023,.092,.842,.676]
 if(part==='toigo_shift_dress')return [1.57,.191,.711,.676]
 if(part==='toigo_male_suit_3')return [5.94,.093,.945,.676]
 if(part.includes('elegant'))return [1.135,.677,.236,.676]
 if(part.includes('suit'))return [1.157,.57,.432,.676]
 return null
}
