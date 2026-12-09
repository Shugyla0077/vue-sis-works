const RAW_BASE_URL = (import.meta.env.VITE_MOCKAPI_URL || '').trim().replace(/\/+$/, '')

export const MOCKAPI_BASE_URL = RAW_BASE_URL
export const isMockApiConfigured = Boolean(
  RAW_BASE_URL && !RAW_BASE_URL.includes('YOUR_PROJECT_ID')
)

async function request(method, path, body) {
  if (!isMockApiConfigured) {
    throw new Error('MockAPI URL is not configured')
  }

  const token = localStorage.getItem('token')
  const headers = {
    'Content-Type': 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const url = `${MOCKAPI_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    const error = new Error(errorText || `HTTP ${response.status}: ${response.statusText}`)
    error.status = response.status
    throw error
  }

  const data = await response.json().catch(() => null)
  return { data, status: response.status }
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, data) => request('POST', path, data),
  put: (path, data) => request('PUT', path, data),
  delete: (path) => request('DELETE', path)
}
