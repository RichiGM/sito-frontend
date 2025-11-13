import { useState, useEffect } from "react"
import Navbar from "../components/Navbar"
import Sidebar from "../components/Sidebar"
import "./AlumnoDashboard.css"

const AlumnoDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Ver Grupos")
  const [grupos, setGrupos] = useState([])
  const [calificaciones, setCalificaciones] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const API_BASE = "http://localhost:8080/api/alumnos"
  const sidebarOptions = ["Ver Grupos", "Ver Calificaciones", "Cambiar Contraseña"]

  // Obtener grupos del alumno
  const fetchGrupos = async () => {
    if (!user?.id) {
      setError("No se pudo identificar al alumno")
      return
    }
    
    setLoading(true)
    setError("")
    try {
      console.log("🔍 Buscando grupos para alumno ID:", user.id)
      const response = await fetch(`${API_BASE}/${user.id}/grupos`)
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log("📊 Grupos recibidos:", data)
      setGrupos(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(`No se pudieron cargar los grupos: ${err.message}`)
      console.error("❌ Error fetching grupos:", err)
    } finally {
      setLoading(false)
    }
  }

  // Obtener calificaciones del alumno
  const fetchCalificaciones = async () => {
    if (!user?.id) {
      setError("No se pudo identificar al alumno")
      return
    }
    
    setLoading(true)
    setError("")
    try {
      console.log("🔍 Buscando calificaciones para alumno ID:", user.id)
      const response = await fetch(`${API_BASE}/${user.id}/calificaciones`)
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log("📊 Calificaciones recibidas:", data)
      setCalificaciones(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(`No se pudieron cargar las calificaciones: ${err.message}`)
      console.error("❌ Error fetching calificaciones:", err)
    } finally {
      setLoading(false)
    }
  }
  
const handleCambiarPassword = async (e) => {
  e.preventDefault()
  
  if (!user?.id) {
    setError("No se pudo identificar al alumno")
    return
  }
  
  const formData = new FormData(e.target)
  const nuevaPassword = formData.get("nuevaPassword")
  const confirmPassword = formData.get("confirmPassword")
  
  // Validar contraseñas
  if (nuevaPassword !== confirmPassword) {
    setError("Las contraseñas no coinciden")
    return
  }
  
  if (nuevaPassword.length < 6) {
    setError("La contraseña debe tener al menos 6 caracteres")
    return
  }
  
  setLoading(true)
  setError("")
  try {
    const response = await fetch(`http://localhost:8080/api/auth/cambiar-contrasena`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        usuario: user.usuario,
        nuevaContrasena: nuevaPassword  // ← Cambio importante aquí
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || `Error ${response.status}`)
    }
    
    // Limpiar formulario y mostrar éxito
    e.target.reset()
    setError("")
    
    alert("✅ Contraseña actualizada correctamente")
    
  } catch (err) {
    setError(`Error al cambiar la contraseña: ${err.message}`)
    console.error("❌ Error changing password:", err)
  } finally {
    setLoading(false)
  }
}
  // Cargar datos cuando cambie la opción activa
  useEffect(() => {
    console.log("🔄 Opción activa cambiada a:", activeOption)
    console.log("👤 Datos del usuario:", user)
    
    if (activeOption === "Ver Grupos") {
      fetchGrupos()
    } else if (activeOption === "Ver Calificaciones") {
      fetchCalificaciones()
    } else {
      // Limpiar datos cuando no se necesiten
      setGrupos([])
      setCalificaciones([])
      setError("")
    }
  }, [activeOption, user?.id])

  const renderContent = () => {
    if (loading) {
      return (
        <div className="content-section">
          <div className="loading">
            <div className="spinner"></div>
            <p>Cargando {activeOption.toLowerCase()}...</p>
          </div>
        </div>
      )
    }

    if (error) {
      return (
        <div className="content-section">
          <div className="error-message">
            <span>⚠️ {error}</span>
            <button 
              className="retry-btn" 
              onClick={activeOption === "Ver Grupos" ? fetchGrupos : fetchCalificaciones}
            >
              Reintentar
            </button>
          </div>
        </div>
      )
    }

    switch (activeOption) {
      case "Ver Grupos":
        return (
          <div className="content-section">
            <div className="section-header">
              <h2>Mis Grupos</h2>
              <button className="refresh-btn" onClick={fetchGrupos} title="Actualizar">
                🔄
              </button>
            </div>
            
            {grupos.length === 0 ? (
              <div className="empty-state">
                <p>📚 No tienes grupos asignados</p>
                <small>Los grupos aparecerán aquí cuando estén asignados</small>
              </div>
            ) : (
              <div className="grid grid-2">
                {grupos.map((grupo, index) => (
                  <div key={index} className="card group-card">
                    <h3>{grupo.nombre || "Sin nombre"}</h3>
                    <p><strong>Profesor:</strong> {grupo.profesor || "No asignado"}</p>
                    <p><strong>Período:</strong> {grupo.periodo || "No especificado"}</p>
                    {grupo.matricula && (
                      <p><strong>Matrícula:</strong> {grupo.matricula}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )

      case "Ver Calificaciones":
        return (
          <div className="content-section">
            <div className="section-header">
              <h2>Mis Calificaciones</h2>
              <button className="refresh-btn" onClick={fetchCalificaciones} title="Actualizar">
                🔄
              </button>
            </div>
            
            {calificaciones.length === 0 ? (
              <div className="empty-state">
                <p>📊 No tienes calificaciones registradas</p>
                <small>Las calificaciones aparecerán aquí cuando estén disponibles</small>
              </div>
            ) : (
              <div className="calificaciones-table">
                <table>
                  <thead>
                    <tr>
                      <th>Materia</th>
                      <th>Calificación</th>
                      <th>Profesor</th>
                      {calificaciones.some(cal => cal.matricula) && <th>Matrícula</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {calificaciones.map((cal, index) => (
                      <tr key={index}>
                        <td>{cal.materia || "Sin especificar"}</td>
                        <td className={`calificacion ${cal.calificacion >= 80 ? "aprobado" : "reprobado"}`}>
                          {cal.calificacion || "N/A"}
                        </td>
                        <td>{cal.profesor || "No asignado"}</td>
                        {cal.matricula && <td>{cal.matricula}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )

      case "Cambiar Contraseña":
        return (
          <div className="content-section">
            <h2>Cambiar Contraseña</h2>
            <div className="card" style={{ maxWidth: "500px" }}>
              <form onSubmit={handleCambiarPassword}>
                <div className="form-group">
                  <label className="form-label">Nueva Contraseña</label>
                  <input 
                    type="password" 
                    name="nuevaPassword"
                    className="form-input" 
                    required 
                    minLength="6"
                    placeholder="Mínimo 6 caracteres"
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirmar Nueva Contraseña</label>
                  <input 
                    type="password" 
                    name="confirmPassword"
                    className="form-input" 
                    required 
                    minLength="6"
                    placeholder="Repite la contraseña"
                    disabled={loading}
                  />
                </div>
                
                {error && activeOption === "Cambiar Contraseña" && (
                  <div className="error-message" style={{marginBottom: '15px'}}>
                    {error}
                  </div>
                )}
                
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={loading}
                  style={{width: '100%'}}
                >
                  {loading ? "🔄 Actualizando..." : "✅ Actualizar Contraseña"}
                </button>
              </form>
            </div>
          </div>
        )

      default:
        return (
          <div className="content-section">
            <h2>Bienvenido al Dashboard</h2>
            <p>Selecciona una opción del menú para comenzar</p>
          </div>
        )
    }
  }

  // Verificar que user tenga los datos necesarios
  if (!user) {
    return (
      <div className="dashboard">
        <div className="error-message">
          <h2>Error: No se encontraron datos del usuario</h2>
          <button onClick={onLogout}>Volver al Login</button>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <Navbar user={user} onLogout={onLogout} />
      <div className="dashboard-container">
        <Sidebar 
          options={sidebarOptions} 
          activeOption={activeOption} 
          onOptionSelect={setActiveOption} 
        />
        <div className="dashboard-content">
          <div className="user-info-card">
            <h2>Información del Alumno</h2>
            <div className="user-details">
              <p><strong>ID:</strong> {user.id || "No disponible"}</p>
              <p><strong>Matrícula:</strong> {user.matricula || "No disponible"}</p>
              <p><strong>Nombre:</strong> {user.nombre || user.usuario || "No disponible"}</p>
              <p><strong>Carrera:</strong> {user.carrera || "No disponible"}</p>
              <p><strong>Usuario:</strong> {user.usuario || "No disponible"}</p>
            </div>  
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default AlumnoDashboard