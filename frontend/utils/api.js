const API_BASE = 'http://localhost:5000'

export async function fetchGraph() {
  const res = await fetch(`${API_BASE}/graph`)
  return res.json()
}

export async function postRoute(payload) {
  const res = await fetch(`${API_BASE}/route`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  return res.json()
}

// New: call external solver endpoint at http://localhost:5000/api/route
export async function getShortestPath(graph, start, end, opts = {}) {
  try {
    const url = 'http://localhost:5000/api/route'
    const body = {
      graph,
      start,
      end,
      vehicleLoad: opts.vehicleLoad || 0,
      timeWindow: opts.timeWindow || null
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Server responded ${res.status}: ${text}`)
    }

    const data = await res.json()
    return data
  } catch (err) {
    console.error('getShortestPath error', err)
    throw err
  }
}