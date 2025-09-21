import { useState } from "react"
import Navbar from "../components/Navbar"
import Sidebar from "../components/Sidebar"
import FormInput from "../components/FormInput"
import "./RecursosHumanosDashboard.css"

const RecursosHumanosDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Registrar Profesores")

  const sidebarOptions = ["Registrar Profesores", "Cambiar Contraseña"]

  const [profesorForm, setProfesorForm] = useState({
    numeroEmpleado: "",
    nombre: "",
    puesto: "Personal de RH",
  })

  const puestoOptions = ["Personal de RH", "Servicios Escolares", "Profesor"]

  const profesores = [
    { numeroEmpleado: "EMP001", nombre: "Dr. García Martínez", puesto: "Profesor" },
    { numeroEmpleado: "EMP002", nombre: "Ing. López Rodríguez", puesto: "Profesor" },
    { numeroEmpleado: "EMP003", nombre: "Dr. Martínez Pérez", puesto: "Profesor" },
  ]

  const handleProfesorInputChange = (field) => (e) => {
    setProfesorForm({
      ...profesorForm,
      [field]: e.target.value,
    })
  }

  const renderContent = () => {
    switch (activeOption) {
      case "Registrar Profesores":
        return (
          <div className="content-section">
            <h2>Registrar Profesores</h2>
            <div className="grid grid-2">
              <div className="card">
                <h3>Nuevo Profesor</h3>
                <form>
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
                        <option key={puesto} value={puesto}>
                          {puesto}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Registrar Profesor
                  </button>
                </form>
              </div>

              <div className="card">
                <h3>Profesores Registrados</h3>
                <div className="lista-items">
                  {profesores.map((profesor, index) => (
                    <div key={index} className="item-card">
                      <p>
                        <strong>{profesor.numeroEmpleado}</strong>
                      </p>
                      <p>{profesor.nombre}</p>
                      <p className="item-subtitle">{profesor.puesto}</p>
                      <div className="item-actions">
                        <button className="btn btn-secondary btn-sm">Editar</button>
                        <button className="btn btn-danger btn-sm">Eliminar</button>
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
            <h2>Recursos Humanos</h2>
            <div className="user-details">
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

export default RecursosHumanosDashboard
