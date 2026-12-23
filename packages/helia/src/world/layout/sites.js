import {perimeter,bounds,within} from '../../core/polygon.js'
import rows from '../../../content/world/retailSites.json' with {type:'json'}

// The generator references fixed parcel numbers. The array may be reordered.
export const commerce=[...rows].sort((a,b)=>a.id-b.id).map((row,id)=>{
 if(id!==row.id)throw Error('Invalid retail parcel ID: '+row.id)
 const {name,style,height,radius,path,active}=row
 let {pts,edges}=perimeter(path,radius)
 return {id,name,style,height,radius,path,active,pts,edges,...bounds(pts)}
})
export const skylight=[105,117,-103,-91]
export const atriumSite=bounds([[94,-82],[128,-82],[128,-118],[94,-118]])
// Ground openings in island fill above retail are real geometry.
export const centres=[...commerce,atriumSite]
export const noPlant=(x,z,p=0)=>centres.some(s=>within(s,x,z,p))||
  x>-188-p&&x< -36+p&&z>98-p&&z<194+p||x>34-p&&x<264+p&&z>99-p&&z<192+p||
  x>33-p&&x<208+p&&z< -91+p&&z> -197-p||x> -214-p&&x< -38+p&&z< -102+p&&z> -164-p
