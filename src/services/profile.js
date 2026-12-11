import { apiRequest } from './api.js'
import { setSession, toSessionUser } from './auth.js'

function saveUser(user) {
  return setSession(toSessionUser(user))
}

export async function updateProfile({ name, email }) {
  const user = await apiRequest('/users/me', { method: 'PUT', auth: true, body: { name, email } })
  return saveUser(user)
}

export async function uploadPhoto(dataUrl) {
  const blob = await (await fetch(dataUrl)).blob()
  const form = new FormData()
  form.append('file', blob, `photo.${(blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`)
  const user = await apiRequest('/users/me/photo', { method: 'POST', auth: true, body: form })
  return saveUser(user)
}

export async function removePhoto() {
  const user = await apiRequest('/users/me/photo', { method: 'DELETE', auth: true })
  return saveUser(user)
}
