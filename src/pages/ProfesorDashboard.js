import { useState, useEffect } from "react" // <-- 1. IMPORTAR useEffect
import Navbar from "../components/Navbar"
import Sidebar from "../components/Sidebar"
import "./ProfesorDashboard.css"

const ProfesorDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Subir Calificaciones")
  const [profesorInfo, setProfesorInfo] = useState(null) // <-- 2. DECLARAR ESTADO

  const sidebarOptions = ["Subir Calificaciones", "Cambiar Contraseña"]

  const grupos = [
    {
      nombre: "Matemáticas I - Grupo A",
      alumnos: [
        { matricula: "2021001", nombre: "Juan Pérez", calificacion: "" },
        { matricula: "2021002", nombre: "María García", calificacion: "" },
        { matricula: "2021003", nombre: "Carlos López", calificacion: "" },
      ],
    },
    {
      nombre: "Programación - Grupo B",
      alumnos: [
        { matricula: "2021004", nombre: "Ana Martínez", calificacion: "" },
        { matricula: "2021005", nombre: "Luis Rodríguez", calificacion: "" },
      ],
    },
  ]

  const [calificaciones, setCalificaciones] = useState(grupos)

  useEffect(() => {
    const fetchProfesorInfo = async () => {
      try {
        // Asegúrate de que esta URL sea la correcta y que tu API esté funcionando
        const res = await fetch("http://ejemplo/api/profesor/")
        if (!res.ok) throw new Error("Error al obtener información del profesor")
        const data = await res.json()
        setProfesorInfo(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchProfesorInfo()
  }, [])

  const handleCalificacionChange = (grupoIndex, alumnoIndex, value) => {
    const newCalificaciones = [...calificaciones]
    newCalificaciones[grupoIndex].alumnos[alumnoIndex].calificacion = value
    setCalificaciones(newCalificaciones)
  }

  const handleCambiarPassword = async (e) => {
    e.preventDefault()

    const actualPassword = e.target[0].value
    const nuevaPassword = e.target[1].value
    const confirmarPassword = e.target[2].value

    // Validación básica
    if (!actualPassword || !nuevaPassword || !confirmarPassword) {
      alert("Todos los campos son obligatorios")
      return
    }

    if (nuevaPassword !== confirmarPassword) {
      alert("La nueva contraseña y la confirmación no coinciden")
      return
    }
    
    // Agregamos una validación para asegurarnos que profesorInfo no sea null
    if (!profesorInfo) {
      alert("No se ha podido cargar la información del profesor. Inténtalo de nuevo.")
      return
    }

    try {
      const res = await fetch("http://ejemplo/api/profesor/pass", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          numeroEmpleado: profesorInfo.numeroEmpleado,
          password: nuevaPassword,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || "Error al cambiar la contraseña")
      }

      alert("Contraseña actualizada con éxito")
      e.target.reset() // Limpia el formulario
    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  const renderContent = () => {
    switch (activeOption) {
      case "Subir Calificaciones":
        return (
          <div className="content-section">
            <h2>Subir Calificaciones</h2>
            {calificaciones.map((grupo, grupoIndex) => (
              <div key={grupoIndex} className="card grupo-card">
                <h3>{grupo.nombre}</h3>
                <div className="alumnos-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Matrícula</th>
                        <th>Nombre</th>
                        <th>Calificación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grupo.alumnos.map((alumno, alumnoIndex) => (
                        <tr key={alumnoIndex}>
                          <td>{alumno.matricula}</td>
                          <td>{alumno.nombre}</td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              className="calificacion-input"
                              value={alumno.calificacion}
                              onChange={(e) =>
                                handleCalificacionChange(
                                  grupoIndex,
                                  alumnoIndex,
                                  e.target.value
                                )
                              }
                              placeholder="0-100"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button className="btn btn-primary mt-4">
                  Guardar Calificaciones
                </button>
              </div>
            ))}
          </div>
        )

      case "Cambiar Contraseña":
        return (
          <div className="content-section">
            <h2>Cambiar Contraseña</h2>
            <div className="card" style={{ maxWidth: "500px" }}>
              <form onSubmit={handleCambiarPassword}>
                <div className="form-group">
                  <label className="form-label">Contraseña Actual</label>
                  <input type="password" className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Nueva Contraseña</label>
                  <input type="password" className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Confirmar Nueva Contraseña
                  </label>
                  <input type="password" className="form-input" />
                </div>
                <button type="submit" className="btn btn-primary">
                  Actualizar Contraseña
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
        <Sidebar
          options={sidebarOptions}
          activeOption={activeOption}
          onOptionSelect={setActiveOption}
        />
        <div className="dashboard-content">
          <div className="user-info-card">
            <h2>Información del Profesor</h2>
            <div className="user-details">
              {profesorInfo ? (
                <>
                  <p>
                    <strong>Número de Empleado:</strong>{" "}
                    {profesorInfo.numeroEmpleado}
                  </p>
                  <p>
                    <strong>Nombre:</strong> {profesorInfo.nombre}
                  </p>
                  <p>
                    <strong>Puesto:</strong> {profesorInfo.puesto}
                  </p>
                </>
              ) : (
                <p>Cargando información...</p>
              )}
            </div>
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default ProfesorDashboard