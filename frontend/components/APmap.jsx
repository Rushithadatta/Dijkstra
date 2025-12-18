import React, { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

function FitBounds({ geojson }){
  const map = useMap()
  useEffect(()=>{
    try{
      const g = L.geoJSON(geojson)
      const bounds = g.getBounds()
      if(bounds.isValid && bounds.isValid()) map.fitBounds(bounds, { padding: [20,20] })
    }catch(e){ /* ignore */ }
  },[geojson, map])
  return null
}

export default function APMap({ nodes = [], edges = [], onSelect = ()=>{}, selected = {}, path = [], trafficMap = {}, showAllEdges = false, showDistricts = false }){
  const nodeById = useMemo(()=>Object.fromEntries((nodes||[]).map(n=>[n.id,n])),[nodes])
  const pathPairs = useMemo(()=>{
    const s = new Set();
    for(let i=0;i<path.length-1;i++){ s.add(`${path[i]}-${path[i+1]}`); s.add(`${path[i+1]}-${path[i]}`) }
    return s
  },[path])

  const [districts, setDistricts] = useState(null)
  useEffect(()=>{
    // build a URL for the geojson asset that's robust to filenames with spaces
    const url = new URL('../src/assests/ANDHRA PRADESH_DISTRICTS.geojson', import.meta.url).href
    fetch(url).then(r=>r.json()).then(j=>setDistricts(j)).catch(()=>setDistricts(null))
  },[])

  // default center roughly Andhra Pradesh
  const center = [15.9129,79.7400]

  return (
    <div style={{padding:8}}>
      <div style={{height:'75vh', width:'100%'}}>
        <MapContainer center={center} zoom={7} style={{height:'100%', width:'100%'}} scrollWheelZoom={true}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {showDistricts && districts && <GeoJSON data={districts} style={()=>({ color:'#666', weight:1, fillOpacity:0.12 })} />}
          {showDistricts && districts && <FitBounds geojson={districts} />}

          {edges && (showAllEdges || (path && path.length >= 2)) && edges.map(e=>{
            const a = nodeById[e.from_node], b = nodeById[e.to_node]
            if(!a || !b || a.lat==null || b.lat==null) return null
            const isPath = pathPairs.has(`${e.from_node}-${e.to_node}`)
            // When not showing all edges, only draw edges that are part of the path
            if(!showAllEdges && !isPath) return null
            const traffic = (trafficMap && trafficMap[e.id]) || 1
            // make non-path edges lighter and slightly transparent
            const color = isPath ? '#2ecc71' : (traffic>=4 ? '#e74c3c' : '#9ba7b4')
            const opacity = isPath ? 0.95 : 0.35
            const weight = isPath ? 6 : 2
            return <Polyline key={e.id} positions={[[a.lat,a.lng],[b.lat,b.lng]]} pathOptions={{color, weight, opacity}} />
          })}

          {nodes && nodes.map(n=>{
            if(n.lat==null||n.lng==null) return null
            const isFrom = selected.from === n.id
            const isTo = selected.to === n.id
            const inPath = path.includes(n.id)
            const fillColor = isFrom ? '#ff7b7b' : (isTo ? '#3ad6b1' : (inPath ? '#2ecc71' : '#0366d6'))
            return (
              <CircleMarker
                key={n.id}
                center={[n.lat,n.lng]}
                radius={10}
                pathOptions={{ color: fillColor, fillColor, fillOpacity: 1 }}
                eventHandlers={{ click: ()=>onSelect(n.id) }}
              />
            )
          })}
        </MapContainer>
      </div>
    </div>
  )
}