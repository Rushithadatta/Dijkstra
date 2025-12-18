import React from 'react'

export default function RouteCard({ result }){
  if(!result) return <div>No result yet.</div>
  const { pathNames = [], cost, distance, edgeIds = [] } = result

  return (
    <div>
      <h3 style={{marginTop:0}}>Optimized Route</h3>
      <div className="small">Total cost (dynamic): <strong>{Number(cost).toFixed(2)}</strong></div>
      <div className="small">Total distance: <strong>{distance} km</strong></div>

      <div className="result-list">
        {pathNames.map((p, i)=> (
          <div key={p.id} className="route-step">{i+1}. {p.name}</div>
        ))}
      </div>

      <div className="small" style={{marginTop:8}}>Edge IDs: {edgeIds.join(', ')}</div>
    </div>
  )
}