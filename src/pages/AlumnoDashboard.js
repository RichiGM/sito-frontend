import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Swal from 'sweetalert2';
import "./AlumnoDashboard.css";

const AlumnoDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Ver Grupos");
  const [grupos, setGrupos] = useState([]);
  const [calificaciones, setCalificaciones] = useState([]);
  const [alumnoInfo, setAlumnoInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_BASE = "http://localhost:8080/api";
  const sidebarOptions = ["Ver Grupos", "Ver Calificaciones", "Cambiar Contraseña"];

  const getAuthHeaders = () => ({
    "Authorization": `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json"
  });

  const fetchAlumnoInfo = async () => {
    try {
      const response = await fetch(`${API_BASE}/alumno/info`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setAlumnoInfo(data);
    } catch (err) {
      console.error("Error fetching alumno info:", err);
      setAlumnoInfo({
        matricula: user.matricula || "N/A",
        nombreCompleto: user.usuario || "N/A",
        carrera: "N/A"
      });
    }
  };

  const fetchGrupos = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/alumno/grupos`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setGrupos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching grupos:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar grupos',
        text: err.message,
        confirmButtonText: 'Reintentar'
      }).then((result) => {
        if (result.isConfirmed) {
          fetchGrupos();
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCalificaciones = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/alumno/calificaciones`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setCalificaciones(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching calificaciones:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar calificaciones',
        text: err.message,
        confirmButtonText: 'Reintentar'
      }).then((result) => {
        if (result.isConfirmed) {
          fetchCalificaciones();
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCambiarPassword = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const contrasenaActual = formData.get("contrasenaActual");
    const nuevaPassword = formData.get("nuevaPassword");
    const confirmPassword = formData.get("confirmPassword");

    if (nuevaPassword !== confirmPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'Las contraseñas no coinciden',
        text: 'Por favor verifica que ambas contraseñas sean iguales'
      });
      return;
    }

    if (nuevaPassword.length < 6) {
      Swal.fire({
        icon: 'warning',
        title: 'Contraseña muy corta',
        text: 'La contraseña debe tener al menos 6 caracteres'
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/auth/cambiar-contrasena`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          usuario: user.usuario,
          contrasenaActual,
          nuevaContrasena: nuevaPassword
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}`);
      }

      e.target.reset();

      Swal.fire({
        icon: 'success',
        title: 'Contraseña actualizada',
        text: 'Tu contraseña ha sido cambiada exitosamente',
        timer: 2000,
        showConfirmButton: false
      });

    } catch (err) {
      console.error("Error changing password:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error al cambiar contraseña',
        text: err.message
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initData = async () => {
      await fetchAlumnoInfo();
      if (activeOption === "Ver Grupos") {
        await fetchGrupos();
      }
    };

    const timeoutId = setTimeout(() => {
      initData();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (activeOption === "Ver Grupos") {
      fetchGrupos();
    } else if (activeOption === "Ver Calificaciones") {
      fetchCalificaciones();
    } else {
      setGrupos([]);
      setCalificaciones([]);
    }
  }, [activeOption]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="content-section">
          <div className="loading">
            <div className="spinner"></div>
            <p>Cargando {activeOption.toLowerCase()}...</p>
          </div>
        </div>
      );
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
                  <div key={grupo.grupoId || index} className="card group-card">
                    <h3>{grupo.nombreGrupo || "Sin nombre"}</h3>
                    <p><strong>Carrera:</strong> {grupo.carrera || "No especificada"}</p>
                    <p><strong>Profesor:</strong> {grupo.profesorMatricula || "No asignado"}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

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
                      <th>Inscripción ID</th>
                      <th>Calificación</th>
                      <th>Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calificaciones.map((cal, index) => (
                      <tr key={cal.calificacionId || index}>
                        <td>{cal.inscripcionId || "N/A"}</td>
                        <td className={`calificacion ${cal.calificacion >= 70 ? "aprobado" : "reprobado"}`}>
                          {cal.calificacion || "N/A"}
                        </td>
                        <td>{cal.fechaRegistro ? new Date(cal.fechaRegistro).toLocaleDateString('es-MX') : "N/A"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );

      case "Cambiar Contraseña":
        return (
          <div className="content-section">
            <h2>Cambiar Contraseña</h2>
            <div className="card" style={{ maxWidth: "500px" }}>
              <form onSubmit={handleCambiarPassword}>
                <div className="form-group">
                  <label className="form-label">Contraseña Actual</label>
                  <input
                    type="password"
                    name="contrasenaActual"
                    className="form-input"
                    required
                    minLength="6"
                    placeholder="Ingresa tu contraseña actual"
                    disabled={loading}
                  />
                </div>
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

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%' }}
                >
                  {loading ? "🔄 Actualizando..." : "✅ Actualizar Contraseña"}
                </button>
              </form>
            </div>
          </div>
        );

      default:
        return (
          <div className="content-section">
            <h2>Bienvenido al Dashboard</h2>
            <p>Selecciona una opción del menú para comenzar</p>
          </div>
        );
    }
  };

  if (!user) {
    return (
      <div className="dashboard">
        <div className="error-message">
          <h2>Error: No se encontraron datos del usuario</h2>
          <button onClick={onLogout}>Volver al Login</button>
        </div>
      </div>
    );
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
              <p><strong>Matrícula:</strong> {alumnoInfo?.matricula || "Cargando..."}</p>
              <p><strong>Nombre:</strong> {alumnoInfo?.nombreCompleto || user.usuario || "Cargando..."}</p>
              <p><strong>Carrera:</strong> {alumnoInfo?.carrera || "Cargando..."}</p>
              <p><strong>Usuario:</strong> {user.usuario || "No disponible"}</p>
            </div>
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AlumnoDashboard;