const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '')
const API_PREFIX = '/api/v1'
const TOKEN_KEY = 'movicampus_token'
const SESSION_KEY = 'movicampus_session'

export class ApiError extends Error {
  constructor(message, status, code, errors) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.errors = errors
  }
}

function storage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null }
}

export function getToken() {
  return storage()?.getItem(TOKEN_KEY) || null
}

export function setToken(token) {
  try { storage()?.setItem(TOKEN_KEY, token) } catch {}
}

export function clearAuth() {
  try {
    storage()?.removeItem(TOKEN_KEY)
    storage()?.removeItem(SESSION_KEY)
  } catch {}
}

export function readSession() {
  try {
    const raw = storage()?.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeSession(session) {
  try { storage()?.setItem(SESSION_KEY, JSON.stringify(session)) } catch {}
}

export function resolveAssetUrl(path) {
  if (!path) return null
  if (/^(https?:|data:|blob:)/.test(path)) return path
  return `${API_URL}${path}`
}

function toApiError(status, payload) {
  const error = payload?.error
  const details = Array.isArray(error?.details) ? error.details : []
  const errors = {}
  details.forEach((d) => {
    const key = d.field || 'general'
    if (!errors[key]) errors[key] = d.message
  })
  const message = details[0]?.message || error?.message || 'Ocurrió un error inesperado'
  return new ApiError(message, status, error?.code, Object.keys(errors).length ? errors : undefined)
}

export async function apiRequest(path, { method = 'GET', body, auth = false, token, signal } = {}) {
  const headers = {}
  const bearer = token || (auth ? getToken() : null)
  if (bearer) headers.Authorization = `Bearer ${bearer}`

  let payload = body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  try {
    const options = { method, headers, signal }
    if (payload !== undefined) options.body = payload
    res = await fetch(`${API_URL}${API_PREFIX}${path}`, options)
  } catch (e) {
    if (e?.name === 'AbortError') throw e
    throw new ApiError('No se pudo conectar con el servidor', 0, 'network_error')
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    if (res.status === 401 && auth) clearAuth()
    throw toApiError(res.status, data)
  }
  return data
}
