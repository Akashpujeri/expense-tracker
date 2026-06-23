import { useState } from 'react'
import { loginUser, logoutUser, registerUser } from '../api/authApi'

const ACCESS_TOKEN_KEY = 'token'
const REFRESH_TOKEN_KEY = 'refreshToken'
const USERNAME_KEY = 'username'

export function useAuth() {
  const [accessToken, setAccessToken] = useState(localStorage.getItem(ACCESS_TOKEN_KEY) || '')
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem(REFRESH_TOKEN_KEY) || '')
  const [username, setUsername] = useState(localStorage.getItem(USERNAME_KEY) || '')

  const authenticate = async ({ mode, username, email, password }) => {
    const data = mode === 'login'
      ? await loginUser({ username, password })
      : await registerUser({ username, email, password })

    const access = data.access || data.token
    const refresh = data.refresh || ''
    if (!access) {
      throw new Error('Authentication response did not include an access token')
    }

    const authenticatedUsername = data.user?.username || username
    persistSession({ access, refresh, username: authenticatedUsername })
    return data
  }

  const logout = async () => {
    try {
      await logoutUser({ accessToken, refreshToken })
    } finally {
      clearSession()
    }
  }

  const persistSession = ({ access, refresh, username }) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, access)
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh)
    localStorage.setItem(USERNAME_KEY, username)
    setAccessToken(access)
    setRefreshToken(refresh)
    setUsername(username)
  }

  const clearSession = () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(USERNAME_KEY)
    setAccessToken('')
    setRefreshToken('')
    setUsername('')
  }

  return {
    accessToken,
    username,
    isAuthenticated: Boolean(accessToken),
    authenticate,
    logout,
  }
}
