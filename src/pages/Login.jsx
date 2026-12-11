import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'
import logo from '../assets/images/Logo.svg'
import { login, loginWithGoogle, loginWithApple } from '../services/auth.js'
import { GoogleLogin } from '@react-oauth/google'
import ErrorBoundary from '../components/ErrorBoundary.jsx'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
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
      console.error('Error iniciando sesión con Google:', err)
      setError('No se pudo iniciar sesión con Google')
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

          <form className="form" onSubmit={handleSubmit}>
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
              Regístrase
            </a>
          </p>

          <div className="divider">
            <span>o continuar con</span>
          </div>

          <div className="social-row">
            <ErrorBoundary>
              <GoogleLogin
                clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}
                onSuccess={handleGoogleSuccess}
                onError={() => {
                  console.error('El usuario canceló el inicio de sesión con Google')
                }}
                disabled={loading}
              />
            </ErrorBoundary>
            <button
              type="button"
              className="btn-social"
              onClick={handleAppleLogin}
              disabled={loading}
            >
              <i className="fa-brands fa-apple" /> Apple
            </button>
          </div>
        </main>

        <div className="home-indicator" aria-hidden="true" />
      </div>
    </div>
  )
}
