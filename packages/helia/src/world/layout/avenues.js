// Survey in metres, +X east, +Z south. Named coordinates are real
// junctions. Unnamed points are kerb alignments with a tangent radius.
// Main drives follow the old piers. Local lanes retain the slant of
// the workers' housing west of the grain elevator.
export const wharf={
 district:'西埠',prefix:'W',
 nodes:{
  ridge:[-920,-278],yard:[-716,-253],dye:[-722,-221],
  westGate:[-973,-87],winch:[-889,-105],store:[-730,-174],
  westBay:[-999,48],tram:[-838,45],dock:[-754,32],lock:[-739,-5],
  net:[-985,196],boiler:[-786,176],sail:[-686,217],
  lab:[-688,-368],iron:[-968,-182]
 },
 roads:[
  ['坞区西路','Dock West',8.2,'westGate','winch'],
  ['锚链路','Cable Road',7.1,'westGate',[-969,-141,51],'iron',[-968,-222,35],[-945,-262,25],'ridge'],
  ['缆车街','Tram Street',6.8,'ridge',[-876,-285,25],[-829,-251,32],[-784,-243,35],'yard'],
  ['修造路','Repair Row',7.2,'yard',[-711,-297,31],[-702,-323,22],'lab',[-727,-386,27],[-783,-392,26],[-919,-313,30],'ridge'],
  ['北栈外路','North Quay',5.7,'yard',[-678,-267,28],[-639,-275,19],[-640,-245,11],[-614,-241,11],[-614,-174,18],[-673,-186,19],'store'],
  ['粮仓路','Silo Road',7.6,'yard','dye','store',[-746,-50,32],'lock','dock',[-786,91,21],[-801,112,21],[-802,138,24],'boiler'],
  ['机修巷','Mill Lane',5.6,'iron',[-860,-203,22],[-777,-219,17],'dye'],
  ['灯船路','Beacon Road',6.8,'westGate',[-994,-27,30],'westBay','net'],
  ['灯船南里','South Beacon',4.47,'boiler',[-788,220,17],[-788,281,25],[-822,294,31],[-927,290,24],[-951,285,22],[-979,269,12],'net',{one:true}],
  ['海洋路','Marine Road',7.5,'westBay','tram','dock'],
  ['印花里','Print Lane',5.8,'winch',[-860,-26,38],'tram'],
  ['卸货道','Freight Drive',4.6,'lock',[-659,-6,35],[-489,-5,35],[-474,1,19],[-472,62,15],[-538,62,46],[-569,55,28],[-600,53,42],[-642,53,42],[-674,52,23],[-715,52,28],[-731,49,15],'dock',{one:true}],
  ['帆影路','Sail Road',7.2,'boiler',[-719,192,36],'sail'],
  ['回声街','Echo Street',6.2,'sail',[-651,259,24],[-637,283,18],[-605,280,26],[-585,261,33],[-504,252,35],[-466,241,21],[-481,212,15],[-585,216,19],'sail']
 ],
 portals:[
  // A portal alignment is ALWAYS listed from daylight to the deep end.
  {id:'W1',title:'实验厂',en:'Marine Lab',from:'lab',k:0,into:true,run:185,flat:26,via:[[-512,-348,57],[-455,-286,54],[-444,-144,45]]},
  {id:'W2',title:'坞区西路',en:'Dock West',from:'winch',k:2,into:false,via:[[-710,-158,79],[-551,-158,64],[-481,-102,58],[-477,144,63]]},
  {id:'W3',title:'结网里',en:'Net Yard',from:'net',k:3,into:true,via:[[-762,169,106],[-674,172,81],[-497,311,109],[-144,351,56]]}
 ]
}

// Northbank. The buried seawall and the station concourse remain
// continuous, the crescent takes pick-up traffic to both station flanks.
export const campus={
 district:'北岸',prefix:'N',
 nodes:{
  gate:[-265,-730],heath:[-454,-714],arch:[-521,-609],salt:[-442,-567],
  breakwater:[-256,-675],dike:[-230,-567],pier:[-114,-457],museum:[-132,-563],
  hub:[-137,-687],sun:[133,-692.5],lyceum:[152,-543],garden:[112,-423],
  willow:[372,-702],shell:[252,-552],school:[253,-691],
  elm:[511,-670],sport:[512,-537],east:[226,-442],station:[197,-794],hotel:[196,-692],court:[430,-528]
 },
 roads:[
  ['古堤路','Old Seawall',6.1,'gate',[-300,-721,37],[-353,-712,28],'heath',[-480,-714,16],[-506,-680,23],[-527,-651,30],'arch',[-520,-565,22],[-497,-516,20],[-456,-548,29],'salt',[-419,-589,35],[-441,-640,37],[-442,-670,22],[-453,-689,18],'heath'],
  ['学园路','Campus Road',6.5,'gate',[-274,-711,13],[-267,-693,17],'breakwater',[-217,-617,41],'dike'],
  ['光穹西路','Aurora West',8.2,'gate',[-250,-796,21],[-131,-797,31],[-131,-726,54],'hub',[-131,-600,63],'museum',[-125,-527,24],[-120,-510,30],'pier'],
  ['林院路','College Drive',6.8,'breakwater',[-221,-695,22],[-157,-695,38],'hub'],
  ['冠廊道','Canopy Road',6.55,'hub',[-39,-687.45,55],[0,-695,44],[85,-696,35],'sun','hotel','school','willow'],
  ['水门巷','Watergate',5.8,'dike',[-180,-566,19],'museum'],
  ['听潮大道','Sound Avenue',8.4,'pier',[-78,-445,55],[-34,-430,55],[40,-426,51],'garden','east',[293,-436,62],[375,-438,45],[418,-481,45],'court'],
  ['光穹东路','Aurora East',7.9,'sun',[132,-782,20],[154,-794,19],'station','hotel'],
  ['星弦路','Starway',7.3,'station',[319,-796,61],[475,-779,42],[560,-740,29],[617,-642,41],[604,-546,28],[583,-523,26],[556,-500,19],[527,-504,25],'sport'],
  ['环庭东路','Atrium East',7.4,'sun',[122,-637,24],[150,-621,24],[153,-548,25],'lyceum',[108,-540,19],[99,-497,33],'garden'],
  ['榆林路','Elm Street',6.8,'school',[251.6,-646,25],[254,-592,38],'shell',[242,-470,54],'east'],
  ['翡翠路','Jade Road',7.2,'lyceum',[169,-547,30],'shell',[305,-545,63],'court','sport','elm',[471,-700,47],'willow'],
  ['风铃巷','Bell Lane',5.9,'elm',[523,-689,11],[548,-687,14],[565,-664,25],[560,-562,26],'sport']
 ],
 portals:[
  {id:'N1',title:'学园路',en:'Campus',from:'gate',k:3,into:false,via:[[-54,-730,48],[-144,-548,108]]},
  {id:'N2',title:'日暮路',en:'Sundown',from:'willow',k:1,into:true,via:[[372,-543,75],[334,-476,64],[144,-381,91]]}
 ]
}

// East Delta. Expo-bound vehicles circle the halls. The old lantern
// street is served from the back, across a change in street scale.
// Only the orchard access and a narrow electric shuttle reach the reeds.
export const expo={
 district:'东洲',prefix:'E',
 nodes:{
  fair:[447,-151],pier:[411,-162],quay:[455,50],
  gate:[786,-254],dock:[779,30],garden:[883,-232],port:[925,43],
  silk:[1000,-136],hills:[971,-176],grove:[789,-79],
  reed:[706,89],trough:[898,73],
  crop:[720,195],south:[641,260],lotus:[719,267],
  house:[933,160],hatch:[842,270],bank:[955,243],weir:[896,270],walk:[922,397],
  pond:[899,475],bay:[846,118],harvest:[418,266]
 },
 roads:[
  ['会展北路','Expo North',7.6,'pier',[428,-212,37],[435,-250,35],[497,-252,29],[514,-338,33],[511,-385,20],[570,-418,41],[750,-388,39],[790,-353,37],'gate'],
  ['琉璃大道','Glaze Avenue',7.4,'gate',[795,-182,45],[789,-127,52],'grove',[782,5,42],'dock'],
  ['燕翼路','Wing Road',7.1,'gate',[867,-222,28],'garden',[950,-216,27],'hills',[995,-170,13],'silk'],
  ['滨海路','East Strand',5.6,'port',[983,12,31],[1013,-70,26],[1004,-109,25],'silk'],
  ['园西路','Garden West',5.18,'fair','pier',{one:true,landing:'E1'}],
  ['堤外路','Promenade',6.3,'pier',[399,-86,36],[397,-23,37],[402,25,23],'quay'],
  ['燕翼南路','South Wing',7.2,'quay',[553,74.6,19],[579,52,19],[608,43.2,35],[696,43.2,42],[759,21,23],'dock'],
  ['会展南路','Expo South',6.5,'quay',[421,81,22],[456,109,23],[545,114,33],[582,107,39],[648,110,38],'reed',[757,64,28],'dock'],
  ['芦汊桥','Reed Bridge',6.2,'reed','crop',{bridge:true,rise:1.5}],
  ['花房路','Glasshouse',5.8,'crop','lotus','south'],
  ['庭兰西路','West Garden',5.5,'crop',[663,195,33],[498,192,39],[446,210,49],[420,233,22],'harvest'],
  ['稻香路','Harvest Lane',5.2,'south',[612,343,31],[609,401,29],[563,404,26],[458,381,27],[414,330,22],[413,287,24],'harvest'],
  ['花房东路','East Garden',5.4,'lotus',[745,268,28],[788,267,35],'hatch',[849,202,44],'bay'],
  ['湿地北路','Marsh North',5.8,'port',[918,67,13],'trough',[844,82,17],'bay',[872,140,21],'house',[963,166,23],'bank'],
  ['苇岸路','Reed Strand',5.3,'hatch','weir',[936,269,18],'bank',[984,230,24],[1022,232,20],[1046,275,26],[1023,337,36],[989,375,21],'walk'],
  ['泻湖路','Lagoon Drive',5.1,'weir',[902,315,35],[924,348,29],'walk'],
  ['苇岛桥','Island Bridge',5.6,'walk','pond',{bridge:true,rise:1.14}],
  ['潮石环路','Tide Loop',4.1,'pond',[927,472,13],[934,487,12],[899,506,20],[872,492,20],'pond',{one:true}]
 ],
 portals:[
  {id:'E1',title:'会展北路',en:'Expo North',from:'fair',k:0,into:false,via:[[447,27,51],[561,27,52],[561,-144,68]]},
  {id:'E2',title:'灯港',en:'Lantern Bay',from:'port',k:2,into:true,flat:34,via:[[769,21.4,64],[538,144,78]]},
  {id:'E3',title:'南汊',en:'South Inlet',from:'south',k:1,into:false,via:[[471,255,80],[343,344,102],[144,337,58]]}
 ]
}

export const districts=[wharf,campus,expo]
