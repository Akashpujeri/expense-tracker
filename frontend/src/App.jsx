import { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:8000/api'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [expenses, setExpenses] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [newExpense, setNewExpense] = useState({ name: '', amount: '', date: '' })

  const fetchExpenses = async (authToken = token) => {
    if (!authToken) return
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/expenses/`, {
        headers: {
          Authorization: `Token ${authToken}`,
        },
      })
      if (!response.ok) throw new Error('Unable to load expenses')
      const data = await response.json()
      setExpenses(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchExpenses(token)
    }
  }, [token])

  const handleAuth = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = mode === 'login' ? '/auth/login/' : '/auth/register/'
      const payload = mode === 'login'
        ? { username, password }
        : { username, email, password }

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || data.username?.[0] || 'Authentication failed')
      }

      localStorage.setItem('token', data.token)
      setToken(data.token)
      setUsername('')
      setPassword('')
      setEmail('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/auth/logout/`, {
        method: 'POST',
        headers: {
          Authorization: `Token ${token}`,
        },
      })
    } finally {
      localStorage.removeItem('token')
      setToken('')
      setExpenses([])
      setError('')
    }
  }

  const handleCreateExpense = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const response = await fetch(`${API_BASE}/expenses/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          name: newExpense.name,
          amount: newExpense.amount,
          date: newExpense.date || new Date().toISOString().slice(0, 10),
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Could not create expense')
      }

      setExpenses((prev) => [data, ...prev])
      setNewExpense({ name: '', amount: '', date: '' })
    } catch (err) {
      setError(err.message)
    }
  }

  if (!token) {
    return (
      <main className="app-shell auth-shell">
        <section className="panel auth-panel">
          <p className="eyebrow">Expense Tracker</p>
          <h1>{mode === 'login' ? 'Login' : 'Create account'}</h1>
          <form onSubmit={handleAuth}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            {mode === 'register' && (
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>
          <p className="toggle-link">
            {mode === 'login' ? 'New here?' : 'Already have an account?'}
            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>
          {error && <p className="error">{error}</p>}
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell dashboard-shell">
      <section className="panel dashboard-top">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Expense overview</h1>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </section>

      <section className="panel">
        <h2>Add expense</h2>
        <form className="expense-form" onSubmit={handleCreateExpense}>
          <input
            type="text"
            placeholder="Expense name"
            value={newExpense.name}
            onChange={(e) => setNewExpense({ ...newExpense, name: e.target.value })}
          />
          <input
            type="number"
            step="0.01"
            placeholder="Amount"
            value={newExpense.amount}
            onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
          />
          <input
            type="date"
            value={newExpense.date}
            onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
          />
          <button type="submit">Save expense</button>
        </form>
      </section>

      <section className="panel">
        <h2>Recent expenses</h2>
        {loading ? (
          <p>Loading expenses...</p>
        ) : (
          <ul className="expense-list">
            {expenses.map((expense) => (
              <li key={expense.id}>
                <div>
                  <strong>{expense.name}</strong>
                  <span>{expense.date}</span>
                </div>
                <strong>${Number(expense.amount).toFixed(2)}</strong>
              </li>
            ))}
          </ul>
        )}
        {error && <p className="error">{error}</p>}
      </section>
    </main>
  )
}

export default App
