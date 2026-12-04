import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthModel from '../../models/AuthModel'
import AlertMessage from '../common/AlertMessage'
import '../../styles/Login.css'

const ForgotPasswordView = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const value = email.trim().toLowerCase()
    if (!value) {
      setError('Ingresa tu correo electrónico')
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) {
      setError('Ingresa un correo válido')
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await AuthModel.forgotPassword(value)
      if (!result.success) {
        setError(result.error || 'No se pudo generar el código')
        return
      }
      sessionStorage.setItem('sporting_reset_email', value)
      navigate('/reset-password', { replace: true })
    } catch (err) {
      setError(err?.message || 'Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-split">
      <div className="login-container">
        <div className="login-card sporting-login-card">
          <button type="button" className="login-back-btn" onClick={() => navigate('/login')}>
            ← Volver al login
          </button>

          <div className="login-logo-text">
            <span className="sporting-club-name" style={{ color: '#8B0000' }}>SPORTING</span>
          </div>

          <div className="login-header sporting-header">
            <h1>Recuperar contraseña</h1>
            <p>Ingresa el correo de tu cuenta para generar un código de recuperación</p>
          </div>

          {error && <AlertMessage type="error" message={error} onClose={() => setError('')} />}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Correo electrónico</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="usuario@ejemplo.com"
                disabled={loading}
                className="sporting-input"
                autoComplete="email"
              />
            </div>

            <button type="submit" className="login-button sporting-login-btn" disabled={loading}>
              {loading ? 'Generando código...' : 'Generar código'}
            </button>
          </form>

          <div className="login-footer sporting-footer">
            <p>
              ¿Recordaste tu clave?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  navigate('/login')
                }}
                className="sporting-link"
              >
                Iniciar sesión
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPasswordView