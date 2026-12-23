// Tile extents are in metres. The same indices and physical projection are used by the GLB writer.
export const finishes=[
 // asset, extent, approximate lightness of the unlit sample, name
 ['granite_tile_04',3.10,.39,'花岗石广场'],
 ['pavement_04',3.15,.28,'深色小料石'],
 ['rectangular_paving',3.45,.48,'错缝板岩'],
 ['brick_wall_09',2.5,.55,'手作陶砖'],
 ['oak_wood_planks',1.85,.52,'橡木'],
 ['leafy_grass',2.83,.51,'地被'],
 ['concrete_slab_wall_02',3.68,.47,'预制混凝土'],
 ['white_plaster_02',2.4,.50,'石灰抹面'],
 ['asphalt_06',3.65,.5,'沥青'],
 ['marble_01',2.45,.70,'石灰岩'],
 ['bark_platanus',1.7,.27,'树皮']
]
export const finishByKind={2:5,3:0,4:4,8:8,13:7,19:3,20:6,21:10,22:2,23:9,24:1}
export const skies=['kloofendal_48d_partly_cloudy_puresky','qwantani_sunset_puresky']
export const printImages=['selvedge','voices','inkTide','fanzine','plantPaper']
export const photoChannels=['Diffuse','nor_gl','arm']
export const imageFile=(id,ch)=>id+(ch?'_'+ch:'')+'.jpg'
