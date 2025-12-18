import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from '../components/NavBar.jsx'
import Home from '../pages/Home.jsx'
import Results from '../pages/Results.jsx'

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/results" element={<Results/>} />
        </Routes>
      </div>
    </div>
  )
}

export default App