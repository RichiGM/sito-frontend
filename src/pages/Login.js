import { useState } from "react"
import FormInput from "../components/FormInput"
import Swal from "sweetalert2"
import "./Login.css"

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    usuario: "",
    password: "",
  })

  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleInputChange = (field) => (e) => {
    setFormData({
      ...formData,
      [field]: e.target.value,
    })
  }

  const togglePasswordVisibility = () => {
  setShowPassword(!showPassword)
}

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validar campos vacíos
    if (!formData.usuario.trim() || !formData.password.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Por favor completa todos los campos',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido'
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          usuario: formData.usuario.trim(),
          contrasena: formData.password,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        await Swal.fire({
          icon: 'success',
          title: '¡Bienvenido al SITO!',
          text: `Hola ${data.usuario}, acceso concedido`,
          timer: 2000,
          showConfirmButton: false,
          timerProgressBar: true
        })

        // Guardar token en localStorage
        localStorage.setItem('token', data.token)
        localStorage.setItem('usuario', data.usuario)

        const userData = {
          role: data.rol.toLowerCase(),
          usuario: data.usuario,
          token: data.token
        }

        onLogin(userData)
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error de acceso',
          text: data.error || 'Usuario o contraseña incorrectos',
          confirmButtonColor: '#d33',
          confirmButtonText: 'Reintentar'
        })
      }
    } catch (error) {
      console.error('Error de conexión:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'No se pudo conectar con el servidor. Verifica tu conexión.',
        confirmButtonColor: '#d33',
        confirmButtonText: 'Reintentar'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-background-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
      </div>

      <div className="login-content">
        <div className="login-left">
          <div className="brand-section">
            <div className="brand-logo">
              <div className="logo-icon">
                <div className="logo-square"></div>
                <div className="logo-square"></div>
                <div className="logo-square"></div>
                <div className="logo-square"></div>
              </div>
              <h1>SITO</h1>
            </div>
            <h2>Bienvenido al Sistema</h2>
            <p>Sistema Integral de Tecnología Organizacional</p>
            <div className="features">
              <div className="feature">
                <div className="feature-icon">✓</div>
                <span>Excelencia Académica</span>
              </div>
              <div className="feature">
                <div className="feature-icon">✓</div>
                <span>Comunidad Educativa Unida</span>
              </div>
              <div className="feature">
                <div className="feature-icon">✓</div>
                <span>Formación Integral del Estudiante</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-form-container">
            <div className="form-header">
              <h3>Iniciar Sesión</h3>
              <p>Accede a tu cuenta institucional</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="input-group">
                <FormInput
                  label="Usuario"
                  value={formData.usuario}
                  onChange={handleInputChange("usuario")}
                  placeholder="Ingresa tu usuario"
                  disabled={loading}
                />
              </div>

              <div className="input-group">
                <div className="password-input-container">
                  <FormInput
                    label="Contraseña"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleInputChange("password")}
                    placeholder="Ingresa tu contraseña"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={togglePasswordVisibility}
                    disabled={loading}
                  >
                    {showPassword ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button type="submit" className="login-btn" disabled={loading}>
                <span>{loading ? 'Verificando...' : 'Iniciar Sesión'}</span>
                <div className="btn-arrow">{loading ? '⏳' : '→'}</div>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login