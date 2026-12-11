import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'
import logo from '../assets/images/Logo.svg'
import { login, loginWithGoogle, loginWithApple } from '../services/auth.js'
import { GoogleLogin } from '@react-oauth/google'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import { useSlowRequest } from '../hooks/useSlowRequest.js'
import { isGoogleConfigured } from '../services/google.js'
import { isAppleConfigured } from '../services/apple.js'

const googleEnabled = isGoogleConfigured()
const appleEnabled = isAppleConfigured()

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const slow = useSlowRequest(loading)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Ingresa tu correo y tu contraseña')
      return
    }
    setLoading(true)
    try {
      await login({ email, password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const msg = err?.errors?.credentials || err?.message || 'No se pudo iniciar sesión'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true)
    try {
      await loginWithGoogle(credentialResponse.credential)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.message || 'No se pudo iniciar sesión con Google')
    } finally {
      setLoading(false)
    }
  }

  const handleAppleLogin = async () => {
    setLoading(true)
    try {
      await loginWithApple()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.message || 'No se pudo iniciar sesión con Apple')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-screen">
      <div className="login-container">
        <header className="hero">
          <img src={logo} alt="MoviCampus" className="logo-img" />
        </header>

        <main className="content">
          <h1>¡Te damos la bienvenida!</h1>
          <p className="subtitle">Encuentra la mejor ruta para ir a la Universidad</p>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">Correo universitario</label>
              <div className="input-wrap">
                <i className="fa-regular fa-envelope input-icon" />
                <input
                  id="email"
                  type="email"
                  placeholder="ejemplo@ibero.edu.co"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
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
                  autoComplete="current-password"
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

            {error && <p className="register-error" role="alert">{error}</p>}
            {slow && (
              <p className="slow-hint" role="status">
                <i className="fa-solid fa-hourglass-half" /> El servidor se está activando, puede tardar hasta un minuto.
              </p>
            )}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin" /> Iniciando sesión...
                </>
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </form>

          <p className="register-text">
            ¿No tienes cuenta?{' '}
            <a
              href="#registro"
              onClick={(e) => {
                e.preventDefault()
                navigate('/register')
              }}
            >
              Registrarse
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
                      onSuccess={handleGoogleSuccess}
                      onError={() => setError('No se pudo iniciar sesión con Google')}
                    />
                  </ErrorBoundary>
                )}
                {appleEnabled && (
                  <button
                    type="button"
                    className="btn-social"
                    onClick={handleAppleLogin}
                    disabled={loading}
                  >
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
