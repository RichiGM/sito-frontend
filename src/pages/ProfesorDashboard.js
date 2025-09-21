import { useState } from "react"
import Navbar from "../components/Navbar"
import Sidebar from "../components/Sidebar"
import "./ProfesorDashboard.css"

const ProfesorDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Subir Calificaciones")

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

  const handleCalificacionChange = (grupoIndex, alumnoIndex, value) => {
    const newCalificaciones = [...calificaciones]
    newCalificaciones[grupoIndex].alumnos[alumnoIndex].calificacion = value
    setCalificaciones(newCalificaciones)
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
                              onChange={(e) => handleCalificacionChange(grupoIndex, alumnoIndex, e.target.value)}
                              placeholder="0-100"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button className="btn btn-primary mt-4">Guardar Calificaciones</button>
              </div>
            ))}
          </div>
        )

      case "Cambiar Contraseña":
        return (
          <div className="content-section">
            <h2>Cambiar Contraseña</h2>
            <div className="card" style={{ maxWidth: "500px" }}>
              <form>
                <div className="form-group">
                  <label className="form-label">Contraseña Actual</label>
                  <input type="password" className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Nueva Contraseña</label>
                  <input type="password" className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirmar Nueva Contraseña</label>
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
        <Sidebar options={sidebarOptions} activeOption={activeOption} onOptionSelect={setActiveOption} />
        <div className="dashboard-content">
          <div className="user-info-card">
            <h2>Información del Profesor</h2>
            <div className="user-details">
              <p>
                <strong>Número de Empleado:</strong> {user.numeroEmpleado}
              </p>
              <p>
                <strong>Nombre:</strong> {user.nombre}
              </p>
              <p>
                <strong>Puesto:</strong> {user.puesto}
              </p>
            </div>
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default ProfesorDashboard
