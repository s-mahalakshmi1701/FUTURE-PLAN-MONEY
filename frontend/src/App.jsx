import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [status, setStatus] = useState('checking...')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadData() {
    try {
      setError('')
      const [healthRes, itemsRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/items'),
      ])

      if (!healthRes.ok || !itemsRes.ok) {
        throw new Error('Failed to connect to backend')
      }

      const healthData = await healthRes.json()
      const itemsData = await itemsRes.json()
      setStatus(healthData.status)
      setItems(itemsData)
    } catch (err) {
      setStatus('offline')
      setError(err.message || 'Backend connection error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!title.trim()) return

    try {
      setError('')
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim() }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to add item')
      }
      const created = await res.json()
      setItems((prev) => [created, ...prev])
      setTitle('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    try {
      setError('')
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        throw new Error('Failed to delete item')
      }
      setItems((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main style={{ maxWidth: 600, margin: '2rem auto', padding: '0 1rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Workshop App</h1>
      <p>
        Backend status: <strong>{status}</strong>
      </p>

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new item..."
          style={{ flex: 1, padding: '0.5rem' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem' }}>
          Add
        </button>
      </form>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {loading ? (
        <p>Loading items...</p>
      ) : items.length === 0 ? (
        <p>No items yet.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '0.5rem' }}>
          {items.map((item) => (
            <li
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '6px',
              }}
            >
              <span>{item.title}</span>
              <button type="button" onClick={() => handleDelete(item.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
