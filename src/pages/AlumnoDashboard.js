import { useState } from "react"
import Navbar from "../components/Navbar"
import Sidebar from "../components/Sidebar"
import "./AlumnoDashboard.css"

const AlumnoDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Ver Grupos")

  const sidebarOptions = ["Ver Grupos", "Ver Calificaciones", "Cambiar Contraseña"]

  const grupos = [
    { nombre: "Matemáticas I", profesor: "Dr. García", periodo: "2024-1" },
    { nombre: "Programación", profesor: "Ing. López", periodo: "2024-1" },
    { nombre: "Física", profesor: "Dr. Martínez", periodo: "2023-2" },
  ]

  const calificaciones = [
    { materia: "Matemáticas I", calificacion: 85, profesor: "Dr. García" },
    { materia: "Programación", calificacion: 92, profesor: "Ing. López" },
    { materia: "Física", calificacion: 78, profesor: "Dr. Martínez" },
  ]

  const renderContent = () => {
    switch (activeOption) {
      case "Ver Grupos":
        return (
          <div className="content-section">
            <h2>Mis Grupos</h2>
            <div className="grid grid-2">
              {grupos.map((grupo, index) => (
                <div key={index} className="card">
                  <h3>{grupo.nombre}</h3>
                  <p>
                    <strong>Profesor:</strong> {grupo.profesor}
                  </p>
                  <p>
                    <strong>Período:</strong> {grupo.periodo}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )

      case "Ver Calificaciones":
        return (
          <div className="content-section">
            <h2>Mis Calificaciones</h2>
            <div className="calificaciones-table">
              <table>
                <thead>
                  <tr>
                    <th>Materia</th>
                    <th>Calificación</th>
                    <th>Profesor</th>
                  </tr>
                </thead>
                <tbody>
                  {calificaciones.map((cal, index) => (
                    <tr key={index}>
                      <td>{cal.materia}</td>
                      <td className={`calificacion ${cal.calificacion >= 80 ? "aprobado" : "reprobado"}`}>
                        {cal.calificacion}
                      </td>
                      <td>{cal.profesor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
            <h2>Información del Alumno</h2>
            <div className="user-details">
              <p>
                <strong>Matrícula:</strong> {user.matricula}
              </p>
              <p>
                <strong>Nombre:</strong> {user.nombre}
              </p>
              <p>
                <strong>Carrera:</strong> {user.carrera}
              </p>
            </div>
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default AlumnoDashboard
