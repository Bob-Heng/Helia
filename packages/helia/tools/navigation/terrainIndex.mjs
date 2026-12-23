import fs from 'node:fs'
import {Walker} from '../../src/transport/walking/walk.js'
import {V,abs,hypot,clamp,min,max,mix} from '../../src/core/geo.js'
import {stationPose,stationPlans,atAccess,atFlight} from '../../src/transport/rail/stationMap.js'
import {ports,berthFor} from '../../src/transport/ferries/bayline.js'
import {places} from '../../src/world/layout/destinations.js'
import {shopFlights} from '../../src/world/layout/mallPlan.js'
import {indexFlights} from '../../src/transport/rail/stationMap.js'
import {upperFlights} from '../../src/transport/walking/upperAccess.js'
const w=JSON.parse(fs.readFileSync('work/nav-survey.json'))
const line=(id,k)=>({id,stations:w.services[k],assets:[]})
w.access={plans:stationPlans,upper:upperFlights};indexFlights(w.access,shopFlights);w.highRails={S:line('S',0),N2:line('N2',1)}
const b=new Walker(w)
export {w,b,places,ports,berthFor,stationPose,stationPlans,atAccess,atFlight}
