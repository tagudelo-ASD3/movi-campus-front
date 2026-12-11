import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Profile.css'
import { getSession, logout } from '../services/auth.js'
import { updateProfile, uploadPhoto, removePhoto } from '../services/profile.js'
import { getNotificationPrefs, setNotificationPrefs } from '../services/notifications.js'
import PhotoSelector from '../components/PhotoSelector.jsx'

export default function Profile() {
  const navigate = useNavigate()

  const [sessionUser, setSessionUser] = useState(() => getSession())
  const user = sessionUser || { name: '', email: '', photo: null, version: '1.1' }
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const stored = localStorage.getItem('theme')
      if (stored) return stored === 'dark'
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  })
  const [notificationPrefs, setPrefs] = useState(null)
  const busNotifications = !!notificationPrefs?.bus

  const [showEdit, setShowEdit] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [form, setForm] = useState({ name: user.name, email: user.email, photo: user.photo })

  useEffect(() => {
    if (showEdit) setForm({ name: user.name, email: user.email, photo: user.photo })
  }, [showEdit, user.name, user.email, user.photo])

  useEffect(() => {
    const theme = darkMode ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch {}
  }, [darkMode])

  useEffect(() => {
    if (!showEdit) return
    const onKey = (e) => { if (e.key === 'Escape') setShowEdit(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [showEdit])

  const hasChanges = form.name !== user.name || form.email !== user.email || form.photo !== user.photo

  useEffect(() => {
    getNotificationPrefs().then(setPrefs).catch(() => {})
  }, [])

  const toggleBusNotifications = async () => {
    if (!notificationPrefs) return
    const previous = notificationPrefs
    const next = { ...notificationPrefs, bus: !notificationPrefs.bus }
    setPrefs(next)
    try {
      setPrefs(await setNotificationPrefs(next))
    } catch (err) {
      setPrefs(previous)
      setToast({ type: 'error', message: err?.message || 'No se pudo guardar la preferencia' })
    }
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      let updated = user
      const name = form.name.trim() || user.name
      const email = form.email.trim() || user.email
      if (name !== user.name || email !== user.email) updated = await updateProfile({ name, email })
      if (form.photo !== user.photo) updated = form.photo ? await uploadPhoto(form.photo) : await removePhoto()
      setSessionUser(updated)
      setShowEdit(false)
      setToast({ type: 'success', message: 'Perfil actualizado correctamente' })
    } catch (err) {
      setSessionUser(getSession())
      setToast({ type: 'error', message: err?.message || 'No se pudo guardar el perfil' })
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <div className="profile-screen">
        <header className="profile-header">
        <div className="avatar">
          {user.photo || user.picture ? (
            <img
              src={user.photo || user.picture}
              alt="Foto de perfil"
              className="avatar-img"
            />
          ) : (
            <i className="fa-solid fa-user" />
          )}
        </div>
        <div className="profile-info">
          <h1 className="profile-name">{user.name}</h1>
          <p className="profile-email">{user.email}</p>
          <button className="edit-link" onClick={() => setShowEdit(true)}>Editar perfil</button>
        </div>
      </header>

      <div className="profile-content">
        <section className="section">
          <h2 className="section-title">Ajustes de la aplicación</h2>
          <div className="settings-card">
            <div className="setting-row">
              <span className="setting-label">Notificaciones de bus</span>
              <button
                className={`toggle ${busNotifications ? 'on' : ''}`}
                onClick={toggleBusNotifications}
                disabled={!notificationPrefs}
                aria-pressed={busNotifications}
              >
                <span className="toggle-knob" />
              </button>
            </div>
            <div className="setting-row">
              <span className="setting-label">Modo oscuro</span>
              <button
                className={`toggle ${darkMode ? 'on' : ''}`}
                onClick={() => setDarkMode((v) => !v)}
                aria-pressed={darkMode}
              >
                <span className="toggle-knob" />
              </button>
            </div>
          </div>
        </section>

        <section className="section">
          <h2 className="section-title">Sobre MoviCampus</h2>
          <div className="info-card">
            <button className="info-row">
              <span className="info-label">Versión</span>
              <span className="info-value">1.1</span>
            </button>
            <button className="info-row">
              <span className="info-label">Términos y condiciones</span>
              <i className="fa-solid fa-chevron-right" />
            </button>
            <button className="info-row">
              <span className="info-label">Política de privacidad</span>
              <i className="fa-solid fa-chevron-right" />
            </button>
          </div>
        </section>

        <button className="logout-btn" onClick={() => { logout(); navigate('/login', { replace: true }) }}>Cerrar sesión</button>
      </div>

{showEdit && (
        <div className="profile-modal-backdrop" onClick={() => setShowEdit(false)}>
          <div className="profile-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="edit-profile-title">
            <h2 id="edit-profile-title" className="profile-modal-title">Editar perfil</h2>
            <form onSubmit={saveProfile} className="profile-modal-form">
              <label className="profile-modal-label">
                Nombre
                <input
                  type="text"
                  className="profile-modal-input"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </label>
              <label className="profile-modal-label">
                Correo
                <input
                  type="email"
                  className="profile-modal-input"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
              </label>
              <PhotoSelector
                value={form.photo}
                initialValue={user.photo}
                name={form.name}
                onChange={(photo) => setForm((f) => ({ ...f, photo }))}
                disabled={saving}
              />
              <div className="profile-modal-actions">
                <button type="button" className="profile-modal-cancel" onClick={() => setShowEdit(false)} disabled={saving}>Cancelar</button>
                <button type="submit" className="profile-modal-save" disabled={!hasChanges || saving}>
                  {saving ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin" /> Guardando...
                    </>
                  ) : (
                    'Guardar cambios'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

{toast && (
        <div className={`profile-toast ${toast.type}`} role="status" aria-live="polite">
          <i className={`fa-solid ${toast.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} />
          {toast.message}
        </div>
      )}

      <div className="home-indicator" aria-hidden="true" />
    </div>
  )
}
