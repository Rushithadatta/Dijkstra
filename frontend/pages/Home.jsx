import React, { useEffect, useState } from 'react'
import APMap from '../components/APMap'
import NodeSelector from '../components/NodeSelector'
import { fetchGraph, postRoute, getShortestPath } from '../utils/api'
import { useNavigate } from 'react-router-dom'

export default function Home(){
  const [graph, setGraph] = useState({ nodes: [], edges: [], trafficMap: {}, fuelMap: {} })
  const [showAllEdges, setShowAllEdges] = useState(false)
  const [from, setFrom] = useState(null)
  const [to, setTo] = useState(null)
  const [vehicleLoad, setVehicleLoad] = useState(500)
  const [fromHour, setFromHour] = useState(0)
  const [toHour, setToHour] = useState(23)
  const navigate = useNavigate()

  useEffect(() => {
    load()
    const t = setInterval(load, 5000)
    return () => clearInterval(t)
  }, [])

  async function load(){
    try{
      const g = await fetchGraph()
      setGraph(g)
      // keep selected ids if they exist
    }catch(e){ console.error(e) }
  }

  function onMapSelect(nodeId){
    // toggle: if from not set -> set from, else set to
    if(!from) setFrom(nodeId)
    else if(!to && nodeId!==from) setTo(nodeId)
    else if(nodeId===from) setFrom(null)
    else setTo(nodeId)
  }

  async function submit(e){
    e.preventDefault()
    if(!from || !to) return alert('Select start and end nodes (click map or use dropdown)')
    const payload = { from, to, vehicleLoad: Number(vehicleLoad), timeWindow: { from: Number(fromHour), to: Number(toHour) } }
    try{
      const res = await postRoute(payload)
      navigate('/results', { state: { result: res, graph } })
    }catch(err){ console.error(err); alert('server error') }
  }

  async function submitExternal(e){
    e.preventDefault()
    if(!from || !to) return alert('Select start and end nodes (click map or use dropdown)')
    try{
      const res = await getShortestPath(graph, from, to, { vehicleLoad: Number(vehicleLoad), timeWindow: { from: Number(fromHour), to: Number(toHour) } })
      navigate('/results', { state: { result: res, graph } })
    }catch(err){ console.error(err); alert('external API error: ' + (err.message||err)) }
  }

  return (
    <div>
      <div className="nav card" style={{marginBottom:12}}>
        <div className="header-title">Multi-Constraint Route Optimizer — Andhra Pradesh</div>
        <div className="small">Click nodes on the map to select Start and End. Or use dropdowns.</div>
      </div>

      <div className="grid">
        <div className="card">
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
              <h3 style={{margin:'2px 0'}}>Choose route</h3>
              <div className="small">Start and end selection, vehicle load, and time window.</div>
            </div>
          </div>

          <div style={{marginTop:12}}>
            <NodeSelector nodes={graph.nodes} from={from} to={to} setFrom={setFrom} setTo={setTo} />

            <div style={{marginTop:10}}>
              <label className="small">Vehicle load (kg)</label>
              <div style={{marginTop:6}}>
                <input type="number" className="select" value={vehicleLoad} onChange={e=>setVehicleLoad(e.target.value)} />
              </div>
            </div>

            <div style={{display:'flex', gap:8, marginTop:10}}>
              <div>
                <label className="small">Available from (hour)</label>
                <input type="number" className="select" min={0} max={23} value={fromHour} onChange={e=>setFromHour(e.target.value)} />
              </div>
              <div>
                <label className="small">Available to (hour)</label>
                <input type="number" className="select" min={0} max={23} value={toHour} onChange={e=>setToHour(e.target.value)} />
              </div>
            </div>

            <div style={{marginTop:12, display:'flex', gap:8}}>
              <button className="button" onClick={submit}>Find Best Route</button>
              <button className="button" onClick={submitExternal}>Find via external API</button>
            </div>

            <div style={{marginTop:12}} className="small">Tip: Click a node once to set start, click another node to set end. Click start again to clear.</div>
          </div>
        </div>

        <div className="card">
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
            <div style={{fontWeight:600}}>Map</div>
            <div>
              <label style={{marginRight:8}} className="small">Show all edges</label>
              <button className="button" onClick={()=>setShowAllEdges(s => !s)}>{showAllEdges ? 'Hide' : 'Show'}</button>
            </div>
          </div>
          <APMap nodes={graph.nodes} edges={graph.edges} trafficMap={graph.trafficMap} onSelect={onMapSelect} selected={{from,to}} showAllEdges={showAllEdges} />
        </div>
      </div>
    </div>
  )
}