import React from 'react'

export default function NodeSelector({ nodes = [], from, to, setFrom, setTo }){
  const parseValue = (v) => {
    if (v === '') return null
    const n = Number(v)
    return Number.isNaN(n) ? v : n
  }

  return (
    <div style={{display:'flex', gap:8, alignItems:'center'}}>
      <div>
        <label className="small">Start</label>
        <div>
          <select className="select" value={from ?? ''} onChange={e=>setFrom(parseValue(e.target.value))}>
            <option value="">-- Select start --</option>
            {nodes.map(n=>(<option key={n.id} value={n.id}>{n.name || n.id}</option>))}
          </select>
        </div>
      </div>

      <div>
        <label className="small">End</label>
        <div>
          <select className="select" value={to ?? ''} onChange={e=>setTo(parseValue(e.target.value))}>
            <option value="">-- Select end --</option>
            {nodes.map(n=>(<option key={n.id} value={n.id}>{n.name || n.id}</option>))}
          </select>
        </div>
      </div>
    </div>
  )
}