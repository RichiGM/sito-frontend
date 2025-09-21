import { useState } from "react"
import Navbar from "../components/Navbar"
import Sidebar from "../components/Sidebar"
import FormInput from "../components/FormInput"
import "./ServiciosEscolaresDashboard.css"

const ServiciosEscolaresDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Registrar Alumnos")

  const sidebarOptions = ["Registrar Alumnos", "Registrar Grupos", "Armar Grupos"]

  const [alumnoForm, setAlumnoForm] = useState({
    matricula: "",
    nombre: "",
    carrera: "",
  })

  const [grupoForm, setGrupoForm] = useState({
    nombre: "",
    carrera: "",
  })

  const carreras = [
    { value: "sistemas", label: "Ingeniería en Sistemas" },
    { value: "industrial", label: "Ingeniería Industrial" },
    { value: "civil", label: "Ingeniería Civil" },
    { value: "electronica", label: "Ingeniería Electrónica" },
  ]

  const alumnos = [
    { matricula: "2021001", nombre: "Juan Pérez", carrera: "Ingeniería en Sistemas" },
    { matricula: "2021002", nombre: "María García", carrera: "Ingeniería Industrial" },
  ]

  const profesores = [
    { id: "EMP001", nombre: "Dr. García" },
    { id: "EMP002", nombre: "Ing. López" },
    { id: "EMP003", nombre: "Dr. Martínez" },
  ]

  const grupos = [
    { nombre: "Matemáticas I - Grupo A", carrera: "Ingeniería en Sistemas" },
    { nombre: "Programación - Grupo B", carrera: "Ingeniería en Sistemas" },
  ]

  const handleAlumnoInputChange = (field) => (e) => {
    setAlumnoForm({
      ...alumnoForm,
      [field]: e.target.value,
    })
  }

  const handleGrupoInputChange = (field) => (e) => {
    setGrupoForm({
      ...grupoForm,
      [field]: e.target.value,
    })
  }

  const renderContent = () => {
    switch (activeOption) {
      case "Registrar Alumnos":
        return (
          <div className="content-section">
            <h2>Registrar Alumnos</h2>
            <div className="grid grid-2">
              <div className="card">
                <h3>Nuevo Alumno</h3>
                <form>
                  <FormInput
                    label="Matrícula"
                    value={alumnoForm.matricula}
                    onChange={handleAlumnoInputChange("matricula")}
                    placeholder="Ej: 2024001234"
                  />
                  <FormInput
                    label="Nombre Completo"
                    value={alumnoForm.nombre}
                    onChange={handleAlumnoInputChange("nombre")}
                    placeholder="Nombre completo del alumno"
                  />
                  <FormInput
                    label="Carrera"
                    type="select"
                    value={alumnoForm.carrera}
                    onChange={handleAlumnoInputChange("carrera")}
                    placeholder="Selecciona una carrera"
                    options={carreras}
                  />
                  <button type="submit" className="btn btn-primary">
                    Registrar Alumno
                  </button>
                </form>
              </div>

              <div className="card">
                <h3>Alumnos Registrados</h3>
                <div className="lista-items">
                  {alumnos.map((alumno, index) => (
                    <div key={index} className="item-card">
                      <p>
                        <strong>{alumno.matricula}</strong>
                      </p>
                      <p>{alumno.nombre}</p>
                      <p className="item-subtitle">{alumno.carrera}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )

      case "Registrar Grupos":
        return (
          <div className="content-section">
            <h2>Registrar Grupos</h2>
            <div className="grid grid-2">
              <div className="card">
                <h3>Nuevo Grupo</h3>
                <form>
                  <FormInput
                    label="Nombre del Grupo"
                    value={grupoForm.nombre}
                    onChange={handleGrupoInputChange("nombre")}
                    placeholder="Ej: Matemáticas I - Grupo A"
                  />
                  <FormInput
                    label="Carrera"
                    type="select"
                    value={grupoForm.carrera}
                    onChange={handleGrupoInputChange("carrera")}
                    placeholder="Selecciona una carrera"
                    options={carreras}
                  />
                  <button type="submit" className="btn btn-primary">
                    Registrar Grupo
                  </button>
                </form>
              </div>

              <div className="card">
                <h3>Grupos Registrados</h3>
                <div className="lista-items">
                  {grupos.map((grupo, index) => (
                    <div key={index} className="item-card">
                      <p>
                        <strong>{grupo.nombre}</strong>
                      </p>
                      <p className="item-subtitle">{grupo.carrera}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )

      case "Armar Grupos":
        return (
          <div className="content-section">
            <h2>Armar Grupos</h2>
            <div className="card">
              <h3>Asignar Alumnos y Profesor</h3>
              <form>
                <div className="grid grid-2">
                  <FormInput
                    label="Grupo"
                    type="select"
                    placeholder="Selecciona un grupo"
                    options={grupos.map((g) => ({ value: g.nombre, label: g.nombre }))}
                  />
                  <FormInput
                    label="Profesor Responsable"
                    type="select"
                    placeholder="Selecciona un profesor"
                    options={profesores.map((p) => ({ value: p.id, label: p.nombre }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Alumnos Disponibles</label>
                  <div className="alumnos-grid">
                    {alumnos.map((alumno, index) => (
                      <label key={index} className="alumno-checkbox">
                        <input type="checkbox" />
                        <span>
                          {alumno.nombre} ({alumno.matricula})
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary">
                  Armar Grupo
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
            <h2>Servicios Escolares</h2>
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

export default ServiciosEscolaresDashboard
