import { useState, useEffect } from "react"
import Navbar from "../components/Navbar"
import Sidebar from "../components/Sidebar"
import FormInput from "../components/FormInput"
import "./RecursosHumanosDashboard.css"

const API_BASE = "http://localhost:8080/api/profesores"

const RecursosHumanosDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Registrar Profesores")
  const sidebarOptions = ["Registrar Profesores", "Cambiar Contraseña"]

  const [profesores, setProfesores] = useState([])
  const [profesorForm, setProfesorForm] = useState({
    numeroEmpleado: "",
    nombre: "",
    puesto: "Personal de RH",
    usuarioId: ""
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [editando, setEditando] = useState(null)

  const [passwordError, setPasswordError] = useState("")
  const [passwordLoading, setPasswordLoading] = useState(false)


  const puestoOptions = ["Personal de RH", "Servicios Escolares", "Profesor"]

  // Fetch profesores desde el backend
  const fetchProfesores = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch(API_BASE)
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      setProfesores(Array.isArray(data) ? data : [])
    } catch (err) {
      setError("No se pudieron cargar los profesores: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Manejar inputs del formulario
  const handleProfesorInputChange = (field) => (e) => {
    setProfesorForm({ ...profesorForm, [field]: e.target.value })
  }

  // Guardar o actualizar profesor
  const guardarProfesor = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      if (editando) {
        // PUT para actualizar
        const res = await fetch(`${API_BASE}/${editando}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profesorForm)
        })
        if (!res.ok) throw new Error(`Error ${res.status}`)
        setEditando(null)
      } else {
        // POST para crear
        const res = await fetch(API_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profesorForm)
        })
        if (!res.ok) throw new Error(`Error ${res.status}`)
      }
      setProfesorForm({ numeroEmpleado: "", nombre: "", puesto: "Personal de RH", usuarioId: "" })
      fetchProfesores()
    } catch (err) {
      setError("No se pudo guardar el profesor: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Editar profesor
  const editarProfesor = (profesor) => {
    setProfesorForm({
      numeroEmpleado: profesor.numeroEmpleado,
      nombre: profesor.nombre,
      puesto: profesor.puesto,
      usuarioId: profesor.usuario?.id || ""
    })
    setEditando(profesor.id)
  }

  // Eliminar profesor
  const eliminarProfesor = async (id) => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      fetchProfesores()
    } catch (err) {
      setError("No se pudo eliminar el profesor: " + err.message)
    } finally {
      setLoading(false)
    }
  } 
  // Cambiar contraseña
const handleCambiarPassword = async (e) => {
  e.preventDefault()

  const formData = new FormData(e.target)
  const nuevaPassword = formData.get("nuevaPassword")
  const confirmPassword = formData.get("confirmPassword")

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
    const response = await fetch("http://localhost:8080/api/auth/cambiar-contrasena", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario: user.usuario,        // ⚠️ Usa el usuario logueado
        nuevaContrasena: nuevaPassword
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `Error ${response.status}`)
    }

    e.target.reset()
    alert("✅ Contraseña actualizada correctamente")
  } catch (err) {
    setError(`❌ Error al cambiar la contraseña: ${err.message}`)
    console.error(err)
  } finally {
    setLoading(false)
  }
}


  // Cargar profesores al iniciar o al cambiar opción
  useEffect(() => {
    if (activeOption === "Registrar Profesores") fetchProfesores()
  }, [activeOption])

  const renderContent = () => {
    if (loading) return <p>Cargando {activeOption.toLowerCase()}...</p>
    if (error) return <p className="error-message">{error}</p>

    switch (activeOption) {
      case "Registrar Profesores":
        return (
          <div className="content-section">
            <div className="grid grid-2">
              <div className="card">
                <h3>{editando ? "Editar Profesor" : "Nuevo Profesor"}</h3>
                <form onSubmit={guardarProfesor}>
                  <FormInput
                    label="Número de Empleado"
                    value={profesorForm.numeroEmpleado}
                    onChange={handleProfesorInputChange("numeroEmpleado")}
                    placeholder="Ej: EMP001"
                  />
                  <FormInput
                    label="Nombre Completo"
                    value={profesorForm.nombre}
                    onChange={handleProfesorInputChange("nombre")}
                    placeholder="Nombre completo del profesor"
                  />
                  <div className="form-group">
                    <label className="form-label">Puesto</label>
                    <select
                      className="form-input"
                      value={profesorForm.puesto}
                      onChange={handleProfesorInputChange("puesto")}
                    >
                      {puestoOptions.map((puesto) => (
                        <option key={puesto} value={puesto}>{puesto}</option>
                      ))}
                    </select>
                  </div>
                  <FormInput
                    label="ID Usuario"
                    value={profesorForm.usuarioId}
                    onChange={handleProfesorInputChange("usuarioId")}
                    placeholder="ID del usuario en el sistema"
                  />
                  <button type="submit" className="btn btn-primary">
                    {editando ? "Actualizar Profesor" : "Registrar Profesor"}
                  </button>
                </form>
              </div>

              <div className="card">
                <h3>Profesores Registrados</h3>
                <div className="lista-items">
                  {profesores.map((profesor) => (
                    <div key={profesor.id} className="item-card">
                      <p><strong>{profesor.numeroEmpleado}</strong></p>
                      <p>{profesor.nombre}</p>
                      <p className="item-subtitle">{profesor.puesto}</p>
                      <div className="item-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => editarProfesor(profesor)}>Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => eliminarProfesor(profesor.id)}>Eliminar</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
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
        return null
    }
  }

  return (
    <div className="dashboard">
      <Navbar user={user} onLogout={onLogout} />
      <div className="dashboard-container">
        <Sidebar options={sidebarOptions} activeOption={activeOption} onOptionSelect={setActiveOption} />
        <div className="dashboard-content">
          <div className="user-info-card">
            <h2>Recursos Humanos</h2>
            <div className="user-details">
              <p><strong>Nombre:</strong> {user.nombre}</p>
              <p><strong>Puesto:</strong> {user.puesto}</p>
            </div>
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default RecursosHumanosDashboard

