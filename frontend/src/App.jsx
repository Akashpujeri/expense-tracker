import { useEffect, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [expenses, setExpenses] = useState([])
  const [dashboardData, setDashboardData] = useState(null)
  const [username, setUsername] = useState('')
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [email, setEmail] = useState('')
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [newExpense, setNewExpense] = useState({ name: '', amount: '', date: '' })
  const [newBudget, setNewBudget] = useState('')

  const fetchDashboard = async (authToken = token) => {
    if (!authToken) return
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/dashboard/`, {
        headers: {
          Authorization: `Token ${authToken}`,
        },
      })
      if (!response.ok) throw new Error('Unable to load dashboard data')
      const data = await response.json()
      setDashboardData(data)
      setExpenses(data.recent_expenses || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchDashboard(token)
    }
  }, [token])

  const handleAuth = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!username.trim() || !password.trim()) {
      setError('Username and password are required.')
      return
    }

    if (mode === 'register' && !email.trim()) {
      setError('Email is required to create an account.')
      return
    }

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
        const errorMessage = data.detail || data.username?.[0] || data.email?.[0] || 'Authentication failed'
        throw new Error(errorMessage)
      }

      localStorage.setItem('token', data.token)
      setToken(data.token)
      setUserName(data.user?.username || username)
      setUsername('')
      setPassword('')
      setConfirmPassword('')
      setEmail('')
      setSuccess(mode === 'login' ? 'Welcome back!' : 'Account created successfully!')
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
      setDashboardData(null)
      setUserName('')
      setError('')
      setSuccess('')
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

      setNewExpense({ name: '', amount: '', date: '' })
      await fetchDashboard(token)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSetBudget = async (event) => {
    event.preventDefault()
    setError('')

    if (!newBudget || Number(newBudget) <= 0) {
      setError('Please enter a valid budget amount.')
      return
    }

    try {
      const response = await fetch(`${API_BASE}/budgets/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          amount: Number(newBudget),
          month: new Date().toISOString().slice(0, 10),
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Could not save budget')
      }

      setNewBudget('')
      await fetchDashboard(token)
    } catch (err) {
      setError(err.message)
    }
  }

  const totalSpend = dashboardData?.total_spend || 0
  const budgetAmount = dashboardData?.budget_amount || 0
  const remainingBudget = dashboardData?.remaining_budget || 0
  const budgetProgress = budgetAmount > 0
    ? Math.min(100, Math.max(0, (totalSpend / budgetAmount) * 100))
    : 0
  const isOverBudget = remainingBudget < 0
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  if (!token) {
    return (
      <main className="app-shell auth-shell">
        <section className="panel auth-panel">
          <div className="auth-header">
            <p className="eyebrow">Expense Tracker</p>
            <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
            <p className="auth-subtitle">
              {mode === 'login'
                ? 'Log in to manage your expenses.'
                : 'Start tracking your spending in minutes.'}
            </p>
          </div>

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
            {mode === 'register' && (
              <input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            )}
            <button type="submit" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>

          <p className="toggle-link">
            {mode === 'login' ? 'New here?' : 'Already have an account?'}
            <button onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setError('')
              setSuccess('')
            }}>
              {mode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell dashboard-shell">
      <section className="panel dashboard-hero">
        <div className="dashboard-hero-content">
          <p className="eyebrow">Overview</p>
          <h1>Welcome back, {userName || 'there'} 👋</h1>
          <span className="dashboard-date">{todayLabel}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </section>

      <section className="stats-grid">
        <div className="panel stat-card stat-card-primary">
          <div className="stat-card-top">
            <span>Total spent</span>
            <span className="stat-pill">This month</span>
          </div>
          <strong>${Number(totalSpend).toFixed(2)}</strong>
          <small>{expenses.length} transactions</small>
        </div>
        <div className="panel stat-card">
          <div className="stat-card-top">
            <span>Monthly budget</span>
            <span className="stat-pill">Target</span>
          </div>
          <strong>${Number(budgetAmount).toFixed(2)}</strong>
          <small>{budgetAmount > 0 ? 'Set for this period' : 'No budget set yet'}</small>
        </div>
        <div className="panel stat-card">
          <div className="stat-card-top">
            <span>Remaining</span>
            <span className={`stat-pill ${isOverBudget ? 'pill-danger' : 'pill-success'}`}>
              {isOverBudget ? 'Over' : 'Safe'}
            </span>
          </div>
          <strong className={remainingBudget >= 0 ? 'positive' : 'negative'}>
            ${Number(remainingBudget).toFixed(2)}
          </strong>
          <small>{remainingBudget >= 0 ? 'On track' : 'Needs attention'}</small>
        </div>
      </section>

      <section className="dashboard-layout">
        <div className="panel form-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Quick add</p>
              <h2>Add expense</h2>
            </div>
          </div>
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
        </div>

        <div className="panel budget-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Budget</p>
              <h2>Monthly progress</h2>
            </div>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${budgetProgress}%` }} />
          </div>
          <div className="budget-meta">
            <span>{budgetProgress.toFixed(0)}% used</span>
            <span>${Number(totalSpend).toFixed(2)} / ${Number(budgetAmount).toFixed(2)}</span>
          </div>
          <form className="budget-form" onSubmit={handleSetBudget}>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Set monthly budget"
              value={newBudget}
              onChange={(e) => setNewBudget(e.target.value)}
            />
            <button type="submit">Save budget</button>
          </form>
        </div>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Activity</p>
            <h2>Recent expenses</h2>
          </div>
        </div>
        {loading ? (
          <p className="muted">Loading expenses...</p>
        ) : expenses.length === 0 ? (
          <div className="empty-state">No expenses added yet.</div>
        ) : (
          <div className="expense-table">
            {expenses.map((expense) => (
              <div className="expense-row" key={expense.id}>
                <div>
                  <strong>{expense.name}</strong>
                  <span>{expense.date}</span>
                </div>
                <strong>${Number(expense.amount).toFixed(2)}</strong>
              </div>
            ))}
          </div>
        )}
      </section>

      {dashboardData?.category_totals?.length > 0 && (
        <section className="panel categories-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Insights</p>
              <h2>Top categories</h2>
            </div>
          </div>
          <div className="category-list">
            {dashboardData.category_totals.map((item) => (
              <div className="category-item" key={item.category__name}>
                <span>{item.category__name}</span>
                <strong>${Number(item.total).toFixed(2)}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {error && <p className="error">{error}</p>}
    </main>
  )
}

export default App
