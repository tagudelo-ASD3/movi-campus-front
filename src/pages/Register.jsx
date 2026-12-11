import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Register.css'
import logo from '../assets/images/Logo.svg'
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
        <header className="hero hero-register">
          <img src={logo} alt="MoviCampus" className="logo-img" />
        </header>

        <main className="content">
          <h1>¡Crea tu cuenta!</h1>
          <p className="subtitle">Únete y encuentra la mejor ruta para ir o volver de la universidad</p>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="name">Nombre completo</label>
              <div className="input-wrap">
                <i className="fa-regular fa-user input-icon" />
                <input
                  id="name"
                  type="text"
                  placeholder="Ej. Pedro Pérez"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                  disabled={loading}
                />
              </div>
            </div>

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
                  <i className="fa-solid fa-spinner fa-spin" /> Creando cuenta...
                </>
              ) : (
                'Crear cuenta'
              )}
            </button>
          </form>

          <p className="register-text">
            ¿Ya tienes una cuenta?{' '}
            <a
              href="#login"
              onClick={(e) => {
                e.preventDefault()
                navigate('/login')
              }}
            >
              Iniciar sesión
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
