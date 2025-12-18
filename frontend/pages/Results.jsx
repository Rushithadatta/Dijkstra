import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import RouteCard from '../components/RouteCard'
import APMap from '../components/APMap'

export default function Results(){
  const { state } = useLocation()
  const navigate = useNavigate()
  if(!state || !state.result) return (
    <div className="card">
      <div>No result data. Go back to Home.</div>
      <div style={{marginTop:12}}><button className="button" onClick={()=>navigate('/')}>Go Home</button></div>
    </div>
  )

  const { result, graph } = state
  const pathNodeIds = result.path || []

  const [showAllEdges, setShowAllEdges] = useState(false)

  return (
    <div>
      <div className="nav card" style={{marginBottom:12}}>
        <div className="header-title">Results</div>
        <div className="small">Calculated path and cost</div>
      </div>

      <div className="grid">
        <div className="card">
          <RouteCard result={result} />
        </div>

        <div className="card">
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
            <div style={{fontWeight:600}}>Map</div>
            <div>
              <label style={{marginRight:8}} className="small">Show all edges</label>
              <button className="button" onClick={()=>setShowAllEdges(s=>!s)}>{showAllEdges ? 'Hide' : 'Show'}</button>
            </div>
          </div>
          <APMap nodes={graph.nodes} edges={graph.edges} path={pathNodeIds} trafficMap={graph.trafficMap} selected={{}} showAllEdges={showAllEdges} />
        </div>
      </div>

      <div style={{marginTop:12}}>
        <button className="button" onClick={()=>navigate('/')}>New search</button>
      </div>
    </div>
  )
}
