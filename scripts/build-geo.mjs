import fs from 'node:fs'
import { feature, merge } from 'topojson-client'
import { geoNaturalEarth1, geoPath, geoContains, geoBounds } from 'd3-geo'

const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json','utf8'))
const all = feature(topo, topo.objects.countries).features

const regions = {
  north: ['Morocco','W. Sahara','Algeria','Tunisia','Libya','Egypt'],
  west: ['Mauritania','Senegal','Gambia','Guinea-Bissau','Guinea','Sierra Leone','Liberia',"Côte d'Ivoire",'Mali','Burkina Faso','Ghana','Togo','Benin','Niger','Nigeria'],
  central: ['Chad','Cameroon','Central African Rep.','Eq. Guinea','Gabon','Congo','Dem. Rep. Congo'],
  east: ['Sudan','S. Sudan','Eritrea','Djibouti','Ethiopia','Somalia','Somaliland','Kenya','Uganda','Rwanda','Burundi','Tanzania'],
  south: ['Angola','Zambia','Malawi','Mozambique','Zimbabwe','Botswana','Namibia','South Africa','Lesotho','eSwatini','Madagascar'],
}
const order = Object.keys(regions)
const regionOf = {}
for (const r of order) for (const n of regions[r]) regionOf[n] = r

const africa = all.filter(f => regionOf[f.properties.name])
const missing = Object.keys(regionOf).filter(n => !africa.find(f => f.properties.name === n))
if (missing.length) console.warn('missing', missing)

const W = 640, H = 700
const collection = { type:'FeatureCollection', features: africa }
const proj = geoNaturalEarth1().fitExtent([[20,20],[W-20,H-20]], collection)
const path = geoPath(proj).digits(1)

const countries = africa.map(f => ({
  name: f.properties.name,
  region: regionOf[f.properties.name],
  d: path(f),
  c: path.centroid(f).map(v => Math.round(v*10)/10),
}))

// silhouette: merge every African country geometry
const ids = new Set(africa.map(f=>f.id))
const geoms = topo.objects.countries.geometries.filter(g => africa.find(f=>f.id===g.id))
const merged = merge(topo, geoms)
const outline = path({ type:'Feature', geometry: merged })

const [mx] = proj([0,0])
const b = path.bounds(collection)

// dots
const step = 9
const dots = []
for (let y=b[0][1]; y<=b[1][1]; y+=step) {
  for (let x=b[0][0]; x<=b[1][0]; x+=step) {
    const ll = proj.invert([x,y]); if (!ll) continue
    const idx = africa.findIndex(f => geoContains(f, ll))
    if (idx>=0) dots.push([Math.round(x*10)/10, Math.round(y*10)/10, order.indexOf(countries[idx].region), idx])
  }
}
const out = { W, H, meridianX: Math.round(mx*10)/10, top: Math.round(b[0][1]), bottom: Math.round(b[1][1]), left: Math.round(b[0][0]), right: Math.round(b[1][0]), order, outline, countries, dots }
fs.writeFileSync('src/data/geo.json', JSON.stringify(out))
console.log('countries', countries.length, 'dots', dots.length, 'meridianX', mx, 'bounds', b, 'kb', (JSON.stringify(out).length/1024).toFixed(0))
