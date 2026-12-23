import {overlook} from '../transport/roads/overlook.js'
import {upperStations,approachLanes} from '../transport/walking/upperAccess.js'
import {elevatedStations} from '../transport/rail/highPlatforms.js'
import {concourseGuide} from '../ui/signage/concourseGuide.js'
import {sharedCars} from '../transport/driving/selfDrive.js'
import {stationCharacter} from '../transport/rail/stationScene.js'
import {arrivalGroups} from '../people/crowd/stationLife.js'
import {buildPassages} from '../transport/walking/access.js'
import {stationHalls} from '../transport/rail/halls.js'
import {liftsInService} from '../transport/walking/elevators.js'
import {frequentService} from '../transport/rail/continuousRail.js'
import {musicDeck} from './venues/musicDeck.js'
import {careGarden} from './districts/careGarden.js'
import {sunwheel} from './venues/sunwheel.js'
import {silkRoof} from './venues/silkRoof.js'
import {weatherPost} from './venues/windpost.js'
import {fieldLinks} from './streets/thresholds.js'
import {sailSchool} from './waterfront/lessons.js'
import {sailMarket} from './waterfront/sailMarket.js'
import {pressWalk} from './venues/pressWalk.js'
import {readingRoom} from './venues/reading.js'
import {indigoYard} from './venues/indigo.js'
import {tideHouse} from './venues/tidehouse.js'
import {harbourHouses} from './districts/tilehouses.js'
import {lanternFestival} from './venues/lanternCraft.js'
import {birdHides} from './waterfront/hides.js'
import {shoals} from './waterfront/birds.js'
import {tidalMeadows} from './landscape/tidal.js'
import {shipyard} from './waterfront/shipyard.js'
import {boatSchool} from './waterfront/skiff.js'
import {bayTransit} from '../transport/ferries/piers.js'
import {siding} from './waterfront/siding.js'
import {allotment} from './venues/terrace.js'
import {demonstration} from './venues/demonstration.js'
import {courtCraft} from './streets/courtcraft.js'
import {plantedShelves} from './architecture/parapet.js'
import {streetCraft} from './streets/baycraft.js'
import {directories} from '../ui/signage/directories.js'
import {finishing} from './architecture/finishing.js'
import {fixtures} from './streets/fixtures.js'
import {outdoors} from './landscape/outdoors.js'
import {marshes} from './districts/marsh.js'
import {village} from './districts/village.js'
import {east} from './districts/east.js'
import {north} from './districts/north.js'
import {shores} from './landscape/shores.js'
import {objects,forest} from './architecture/blocks.js'
import {harbour} from './districts/harbour.js'
import {stations} from '../transport/rail/stations.js'
import {atrium,deepParking} from './commerce/atrium.js'
import {streetMarket} from './commerce/commerce.js'
import {cabins} from './architecture/cabin.js'
import {landmarks,groundShadows} from './architecture/detail.js'
import {lookout} from './districts/lookout.js'
import {life} from '../people/crowd/life.js'
import {sideRooms} from '../transport/rail/transitArt.js'
import {rail} from '../transport/rail/rail.js'
import {infrastructure} from '../transport/roads/roads.js'
import {cityTraffic} from '../transport/driving/mobility.js'
import {curbside} from '../transport/roads/curbside.js'
import {outerStreets} from '../transport/roads/streets.js'
import {arcade} from './commerce/arcade.js'
import {civic} from './districts/civic.js'
import {World} from '../core/geo.js'
import {architecture} from './architecture/architecture.js'
import {environment,landscape} from './landscape/nature.js'
import {finishWalks} from './streets/walkFixtures.js'
import {roadGardens} from '../transport/roads/roadGardens.js'
import {worksYard} from './foundry/worksYard.js'
import {mallConnections} from './commerce/mallAccess.js'
// The synchronous exporter and the interactive build use exactly the same
// sequence. The player can return control to the browser between districts.
function* assemble({visitor=false}={}){
 const w=new World();w.visitor=visitor
 function* group(items){
  for(const build of items){build(w);yield}
 }
 yield* group([environment,objects,shores,architecture,civic,lookout,landmarks,streetMarket,landscape,arcade,infrastructure,deepParking,atrium,rail])
 if(visitor){frequentService(w);yield}
 yield* group([stations,harbour,north,east,village,marshes,outdoors])
 forest(w,856);yield
 // Reserve clearance to the soffit of the express viaduct. Retain roots in their tree wells.
 for(let [key,proto] of w.protos){
  if(!key.startsWith('tree')&&key!=='palm')continue
  if(!proto.geo.boundingBox)proto.geo.computeBoundingBox()
  const h=proto.geo.boundingBox.max.y
  for(let entry of proto.locs){
   const v=entry.m.elements
   if(Math.abs(v[12]+39)<9.3&&v[14]<-238&&v[14]>-773&&v[13]<2)v[5]=Math.min(v[5],(7.112-v[13])/h)
  }
 }
 yield* group([fixtures,streetCraft,plantedShelves,courtCraft,demonstration,allotment,siding,bayTransit,boatSchool,shipyard,fieldLinks,weatherPost,tidalMeadows,shoals,birdHides,lanternFestival,harbourHouses,silkRoof,tideHouse,indigoYard,readingRoom,pressWalk,sailMarket,sailSchool,sunwheel,careGarden,musicDeck])
 if(visitor)yield* group([elevatedStations,sideRooms,buildPassages,stationHalls,stationCharacter,arrivalGroups])
 life(w);yield
 if(visitor){
  // Only the projected plan is used to allocate a stable street cast.
  // Once allocated, raised bridges have a single sloped contact surface.
  w.projectDecks=false
  w.floors=w.floors.filter(f=>!f.projection)
  for(const q of w.slopes)if(!q.road)q.half-=.327
  yield* group([upperStations,overlook,mallConnections])
 }
 cabins(w);yield
 if(!visitor)sideRooms(w)
 yield* group([directories,outerStreets,curbside])
 if(visitor){worksYard(w);yield}
 yield* group([groundShadows,cityTraffic])
 if(visitor)yield* group([approachLanes,roadGardens,finishWalks,concourseGuide])
 w.performers();yield
 w.pack();yield
 finishing(w);yield
 if(visitor)yield* group([liftsInService,sharedCars])
 return w
}

export function buildWorld(options){
 const work=assemble(options)
 let step
 do{step=work.next()}while(!step.done)
 return step.value
}

export async function buildVisitorWorld(update){
 const work=assemble({visitor:true})
 let index=0
 for(let step=work.next();;step=work.next()){
  if(step.done)return step.value
  await update(Math.min(1,++index/75))
 }
}
