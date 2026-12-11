import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Register.css'
import { GoogleLogin } from '@react-oauth/google'
import { register, loginWithGoogle, loginWithApple } from '../services/auth.js'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import { useSlowRequest } from '../hooks/useSlowRequest.js'
import { isGoogleConfigured } from '../services/google.js'
import { isAppleConfigured } from '../services/apple.js'

const googleEnabled = isGoogleConfigured()
const appleEnabled = isAppleConfigured()

export default function Register() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const slow = useSlowRequest(loading)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register({ name, email, password, confirmPassword })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const msg = err?.errors ? Object.values(err.errors)[0] : err?.message || 'No se pudo registrar'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async (credentialResponse) => {
    setLoading(true)
    try {
      await loginWithGoogle(credentialResponse.credential)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.message || 'No se pudo registrar con Google')
    } finally {
      setLoading(false)
    }
  }

  const handleApple = async () => {
    setLoading(true)
    try {
      await loginWithApple()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.message || 'No se pudo registrar con Apple')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-screen">
      <div className="login-container">
        <header className="hero">
          <svg className="hero-illustration" viewBox="0 0 360 210" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-info-500)" />
                <stop offset="100%" stopColor="var(--color-primary-050)" />
              </linearGradient>
            </defs>
            <rect width="360" height="210" fill="url(#sky)" />
          </svg>
          <div className="brand-card">
            <div className="brand-icon">
              <i className="fa-solid fa-route" />
            </div>
            <span className="brand-name">MoviCampus</span>
          </div>
        </header>

        <main className="content">
          <h1>Crear cuenta</h1>
          <p className="subtitle">Regístrate para encontrar la mejor ruta</p>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="name">Nombre</label>
              <div className="input-wrap">
                <i className="fa-regular fa-user input-icon" />
                <input
                  id="name"
                  type="text"
                  placeholder="Tu nombre"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="email">Correo Universitario</label>
              <div className="input-wrap">
                <i className="fa-regular fa-envelope input-icon" />
                <input
                  id="email"
                  type="email"
                  placeholder="ejemplo@universidad.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="password">Contraseña</label>
              <div className="input-wrap">
                <i className="fa-solid fa-lock input-icon" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  disabled={loading}
                >
                  <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="confirmPassword">Confirmar contraseña</label>
              <div className="input-wrap">
                <i className="fa-solid fa-lock input-icon" />
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            {error && <p className="register-error" role="alert">{error}</p>}
            {slow && (
              <p className="slow-hint" role="status">
                <i className="fa-solid fa-hourglass-half" /> El servidor se está activando, puede tardar hasta un minuto.
              </p>
            )}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin" /> Registrando...
                </>
              ) : (
                'Registrarse'
              )}
            </button>
          </form>

          <p className="register-text">
            ¿Ya tienes cuenta?{' '}
            <a
              href="#login"
              onClick={(e) => {
                e.preventDefault()
                navigate('/login')
              }}
            >
              Iniciar Sesión
            </a>
          </p>

          {(googleEnabled || appleEnabled) && (
            <>
              <div className="divider">
                <span>o continuar con</span>
              </div>

              <div className="social-row">
                {googleEnabled && (
                  <ErrorBoundary>
                    <GoogleLogin
                      onSuccess={handleGoogle}
                      onError={() => setError('No se pudo registrar con Google')}
                      text="signup_with"
                    />
                  </ErrorBoundary>
                )}
                {appleEnabled && (
                  <button type="button" className="btn-social" onClick={handleApple} disabled={loading}>
                    <i className="fa-brands fa-apple" /> Apple
                  </button>
                )}
              </div>
            </>
          )}
        </main>

        <div className="home-indicator" aria-hidden="true" />
      </div>
    </div>
  )
}
