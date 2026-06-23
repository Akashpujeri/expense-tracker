import { API_BASE_URL } from '../config/api'
import { getApiErrorMessage } from '../utils/apiErrors'

export async function apiRequest(path, { token, fallbackError, ...options } = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const data = await parseResponse(response)
  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, fallbackError))
  }

  return data
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    return null
  }
  return response.json()
}
