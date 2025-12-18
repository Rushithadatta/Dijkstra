import React from 'react'
import { Link } from 'react-router-dom'

export default function Navbar(){
  return (
    <div className="nav">
      <div style={{display:'flex', gap:12, alignItems:'center'}}>
        <div style={{width:44, height:44, borderRadius:8, background:'linear-gradient(135deg,#0366d6,#2bb6f0)'}}></div>
        <div>
          <div style={{fontWeight:700}}>Route Optimizer</div>
          <div className="small">Andhra Pradesh demo</div>
        </div>
      </div>

      <div style={{display:'flex', gap:12}}>
        <Link to="/" className="small">Home</Link>
        <Link to="/results" className="small">Results</Link>
      </div>
    </div>
  )
}