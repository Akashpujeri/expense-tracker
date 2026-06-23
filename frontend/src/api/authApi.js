import { apiRequest } from './http'

export function loginUser(credentials) {
  return apiRequest('/auth/login/', {
    method: 'POST',
    body: JSON.stringify(credentials),
    fallbackError: 'Authentication failed',
  })
}

export function registerUser(userDetails) {
  return apiRequest('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(userDetails),
    fallbackError: 'Authentication failed',
  })
}

export function logoutUser({ accessToken, refreshToken }) {
  return apiRequest('/auth/logout/', {
    method: 'POST',
    token: accessToken,
    body: JSON.stringify({ refresh: refreshToken }),
    fallbackError: 'Logout failed',
  })
}
