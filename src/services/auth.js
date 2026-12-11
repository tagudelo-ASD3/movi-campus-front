const USERS_KEY = 'movicampus_users'
const SESSION_KEY = 'movicampus_session'

function storage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null }
}

function read(key, fallback) {
  const s = storage()
  if (!s) return fallback
  try {
    const raw = s.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  const s = storage()
  if (!s) return
  try { s.setItem(key, JSON.stringify(value)) } catch {}
}

function remove(key) {
  const s = storage()
  if (!s) return
  try { s.removeItem(key) } catch {}
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

export function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 6
}

function normalizeEmail(email) { return String(email || '').trim().toLowerCase() }

function makeId() { return `u_${Date.now()}_${Math.random().toString(36).slice(2, 8)}` }

function makeSalt() {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('')
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder()
  const data = encoder.encode(password + salt)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function verifyPassword(password, salt, hash) {
  const computedHash = await hashPassword(password, salt)
  return computedHash === hash
}

function publicUser(user) {
  if (!user) return null
  const result = { ...user }
  delete result.password
  delete result.salt
  return result
}

export function getUsers() {
  const users = read(USERS_KEY, [])
  return Array.isArray(users) ? users : []
}

export function saveUsers(users) {
  write(USERS_KEY, Array.isArray(users) ? users : [])
  return users
}

export function findUserByEmail(email) {
  const target = normalizeEmail(email)
  return getUsers().find((u) => normalizeEmail(u && u.email) === target) || null
}

export function setSession(user) {
  write(SESSION_KEY, publicUser(user))
  return user
}

export function getSession() { return read(SESSION_KEY, null) }

export function isAuthenticated() { return !!getSession() }

function wrap(user) {
  const result = publicUser(user)
  if (result) {
    result.success = true
    result.ok = true
    result.user = result
  }
  return result
}

export async function register(input) {
  let data = input || {}
  if (typeof input === 'string') data = { email: input }
  const { name, email, password, confirmPassword, ...rest } = data

  const errors = {}
  if (!name || !String(name).trim()) errors.name = 'El nombre es obligatorio'
  if (!isValidEmail(email)) errors.email = 'Correo invalido'
  if (!isValidPassword(password)) errors.password = 'La contrasena debe tener al menos 6 caracteres'
  if (confirmPassword != null && confirmPassword !== password) errors.confirmPassword = 'Las contrasenas no coinciden'
  if (isValidEmail(email) && findUserByEmail(email)) errors.email = 'El correo ya esta registrado'

  if (Object.keys(errors).length > 0) {
    const err = new Error('Validacion fallida')
    err.errors = errors
    throw err
  }

  const salt = makeSalt()
  const passwordHash = await hashPassword(password, salt)

  const user = {
    id: makeId(),
    name: String(name).trim(),
    email: normalizeEmail(email),
    password: passwordHash,
    salt,
    provider: 'email',
    createdAt: new Date().toISOString(),
    ...rest,
  }

  const users = getUsers()
  users.push(user)
  saveUsers(users)
  setSession(user)
  return wrap(user)
}

export async function login(a, b) {
  let email, password
  if (a && typeof a === 'object') {
    email = a.email
    password = a.password
  } else {
    email = a
    password = b
  }

  const user = findUserByEmail(email)
  if (!user || !user.salt || !user.password) {
    const err = new Error('Credenciales invalidas')
    err.errors = { credentials: 'Correo o contrasena incorrectos' }
    throw err
  }

  const valid = await verifyPassword(password, user.salt, user.password)
  if (!valid) {
    const err = new Error('Credenciales invalidas')
    err.errors = { credentials: 'Correo o contrasena incorrectos' }
    throw err
  }

  setSession(user)
  return wrap(user)
}

function socialLogin(provider, name, email) {
  let user = findUserByEmail(email)
  if (!user) {
    user = {
      id: makeId(),
      name,
      email: normalizeEmail(email),
      password: '',
      salt: '',
      provider,
      createdAt: new Date().toISOString(),
    }
    const users = getUsers()
    users.push(user)
    saveUsers(users)
  } else {
    user.provider = provider
  }
  setSession(user)
  return wrap(user)
}

export async function loginWithGoogle(credential) {
  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`
  )
  if (!res.ok) throw new Error('Token de Google inválido')

  const profile = await res.json()
  const email = normalizeEmail(profile.email)

  let user = findUserByEmail(email)
  if (!user) {
    user = {
      id: makeId(),
      name: profile.name,
      email,
      picture: profile.picture,
      provider: 'google',
      googleId: profile.sub,
      createdAt: new Date().toISOString(),
    }
    const users = getUsers()
    users.push(user)
    saveUsers(users)
  } else {
    user.provider = 'google'
    user.googleId = profile.sub
    user.picture = profile.picture
    user.name = profile.name
  }

  setSession(user)
  return wrap(user)
}

export function loginWithApple() {
  return socialLogin('apple', 'Usuario Apple', 'usuario.apple@movicampus.com')
}

export async function ensureDemoUser() {
  const email = 'test@movicampus.com'
  if (findUserByEmail(email)) return
  const salt = makeSalt()
  const passwordHash = await hashPassword('123456', salt)
  const user = {
    id: makeId(),
    name: 'Usuario Demo',
    email: normalizeEmail(email),
    password: passwordHash,
    salt,
    provider: 'email',
    createdAt: new Date().toISOString(),
  }
  const users = getUsers()
  users.push(user)
  saveUsers(users)
}

export function logout() {
  remove(SESSION_KEY)
  return true
}

export default {
  isValidEmail,
  isValidPassword,
  getUsers,
  saveUsers,
  findUserByEmail,
  setSession,
  getSession,
  isAuthenticated,
  register,
  login,
  loginWithGoogle,
  loginWithApple,
  logout,
  ensureDemoUser,
}
