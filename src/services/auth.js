import { requestAppleIdToken } from './apple.js'
import { apiRequest, clearAuth, getToken, readSession, resolveAssetUrl, setToken, writeSession } from './api.js'

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

export function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 6
}

function normalizeEmail(email) { return String(email || '').trim().toLowerCase() }

export function toSessionUser(user) {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    photo: resolveAssetUrl(user.photo_url),
    createdAt: user.created_at,
  }
}

export function getSession() {
  const session = readSession()
  if (!session || !session.user || !getToken()) return null
  if (session.expiresAt && Date.now() >= session.expiresAt) {
    clearAuth()
    return null
  }
  return session.user
}

export function setSession(user) {
  const session = readSession()
  writeSession({ ...session, user })
  return user
}

export function isAuthenticated() { return !!getSession() }

function startSession(response) {
  setToken(response.access_token)
  const user = toSessionUser(response.user)
  writeSession({ user, expiresAt: Date.now() + response.expires_in * 1000 })
  return { ...user, success: true, ok: true, user }
}

export async function register(input) {
  const { name, email, password, confirmPassword } = input || {}

  const errors = {}
  if (!name || !String(name).trim()) errors.name = 'El nombre es obligatorio'
  if (!isValidEmail(email)) errors.email = 'Correo inválido'
  if (!isValidPassword(password)) errors.password = 'La contraseña debe tener al menos 6 caracteres'
  if (confirmPassword != null && confirmPassword !== password) errors.confirmPassword = 'Las contraseñas no coinciden'

  if (Object.keys(errors).length > 0) {
    const err = new Error('Validación fallida')
    err.errors = errors
    throw err
  }

  await apiRequest('/auth/register', {
    method: 'POST',
    body: { name: String(name).trim(), email: normalizeEmail(email), password },
  })
  return login({ email, password })
}

export async function login(a, b) {
  const email = a && typeof a === 'object' ? a.email : a
  const password = a && typeof a === 'object' ? a.password : b
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email: normalizeEmail(email), password },
  })
  return startSession(response)
}

export async function loginWithGoogle(credential) {
  if (!credential) throw new Error('Usa el botón de Google para continuar')
  const response = await apiRequest('/auth/google', { method: 'POST', body: { id_token: credential } })
  return startSession(response)
}

export async function loginWithApple() {
  const { idToken, name } = await requestAppleIdToken()
  const response = await apiRequest('/auth/apple', { method: 'POST', body: { id_token: idToken, name } })
  return startSession(response)
}

export function logout() {
  const token = getToken()
  clearAuth()
  if (token) apiRequest('/auth/logout', { method: 'POST', token }).catch(() => {})
  return true
}

export default {
  isValidEmail,
  isValidPassword,
  toSessionUser,
  setSession,
  getSession,
  isAuthenticated,
  register,
  login,
  loginWithGoogle,
  loginWithApple,
  logout,
}
