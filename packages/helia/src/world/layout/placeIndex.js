// Internal keys survive translation and reordering. Public links use one-based
// visit numbers. The viewer resolves these to zero-based array indices.
const placeKey = /^(central|west|north|east|reed)\.[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
const regions = [null, 'central', 'west', 'north', 'east', 'reed']

export function indexPlaces(records, stops) {
  if (!Array.isArray(records) || !records.length) throw new Error('Missing places')
  const places = new Array(records.length)
  const byId = new Map()
  for (const record of records) {
    const {placeId, visit, area, tab} = record
    if (!placeKey.test(placeId) || !Number.isInteger(area) ||
        placeId.split('.')[0] !== regions[area] || byId.has(placeId)) {
      throw new Error('Invalid or duplicate placeId: ' + placeId)
    }
    if (!Number.isInteger(visit) || visit < 1 || visit > records.length || places[visit - 1]) {
      throw new Error('Invalid or duplicate visit: ' + visit)
    }
    if (!['x','y','z','tx','ty','tz'].every(k => Number.isFinite(record[k])) ||
        !['name','desc','tag'].every(k => typeof record[k] === 'string' && record[k].trim()) ||
        !Number.isInteger(tab) || tab < 0 || tab > 5) {
      throw new Error('Invalid landing or guide data: ' + placeId)
    }
    const place = Object.freeze({...record, i: visit - 1})
    places[place.i] = place
    byId.set(placeId, place)
  }
  if (!Array.isArray(stops) || !stops.length || new Set(stops).size !== stops.length) {
    throw new Error('Invalid M1 stop list')
  }
  const metroIds = stops.map(id => {
    const station = byId.get(id)
    if (!station?.name.endsWith('站')) throw new Error('Invalid M1 station: ' + id)
    return station.i
  })
  const metroNames = metroIds.map(i => places[i].name.slice(0, -1))
  const findPlace = id => byId.get(id)
  return {places: Object.freeze(places), metroIds, metroNames, findPlace}
}
