import { apiRequest } from './api.js'

function fromApi(prefs) {
  return {
    bus: prefs.bus,
    serviceChanges: prefs.service_changes,
    favorites: prefs.favorites,
    stops: prefs.stops,
    operational: prefs.operational,
  }
}

function toApi(prefs) {
  return {
    bus: prefs.bus,
    service_changes: prefs.serviceChanges,
    favorites: prefs.favorites,
    stops: prefs.stops,
    operational: prefs.operational,
  }
}

export async function getNotificationPrefs() {
  return fromApi(await apiRequest('/notifications/preferences', { auth: true }))
}

export async function setNotificationPrefs(prefs) {
  return fromApi(await apiRequest('/notifications/preferences', { method: 'PUT', auth: true, body: toApi(prefs) }))
}

export async function getNotifications() {
  const list = await apiRequest('/notifications', { auth: true })
  return list.map((n) => ({ id: n.id, type: n.type, title: n.title, message: n.message, read: n.read, time: n.created_at }))
}

export async function markAllNotificationsRead() {
  await apiRequest('/notifications/read-all', { method: 'POST', auth: true })
}
