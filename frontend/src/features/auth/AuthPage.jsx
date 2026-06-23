import { useState } from 'react'

export function AuthPage({ onAuthenticate }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [email, setEmail] = useState('')
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const isRegisterMode = mode === 'register'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (isRegisterMode && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!username.trim() || !password.trim()) {
      setError('Username and password are required.')
      return
    }

    if (isRegisterMode && !email.trim()) {
      setError('Email is required to create an account.')
      return
    }

    setLoading(true)
    try {
      await onAuthenticate({ mode, username, email, password })
      setUsername('')
      setPassword('')
      setConfirmPassword('')
      setEmail('')
      setSuccess(isRegisterMode ? 'Account created successfully!' : 'Welcome back!')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setMode(isRegisterMode ? 'login' : 'register')
    setError('')
    setSuccess('')
  }

  return (
    <main className="app-shell auth-shell">
      <section className="panel auth-panel">
        <div className="auth-header">
          <p className="eyebrow">Expense Tracker</p>
          <h1>{isRegisterMode ? 'Create your account' : 'Welcome back'}</h1>
          <p className="auth-subtitle">
            {isRegisterMode
              ? 'Start tracking your spending in minutes.'
              : 'Log in to manage your expenses.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          {isRegisterMode && (
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          )}
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {isRegisterMode && (
            <input
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          )}
          <button type="submit" disabled={loading}>
            {loading ? 'Please wait...' : isRegisterMode ? 'Register' : 'Login'}
          </button>
        </form>

        <p className="toggle-link">
          {isRegisterMode ? 'Already have an account?' : 'New here?'}
          <button type="button" onClick={toggleMode}>
            {isRegisterMode ? 'Login' : 'Register'}
          </button>
        </p>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
      </section>
    </main>
  )
}
