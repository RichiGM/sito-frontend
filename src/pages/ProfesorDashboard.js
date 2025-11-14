import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Swal from 'sweetalert2';
import "./ProfesorDashboard.css";

const ProfesorDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Subir Calificaciones");
  const [profesorInfo, setProfesorInfo] = useState(null);
  const [grupos, setGrupos] = useState([]);
  const [selectedGrupo, setSelectedGrupo] = useState(null);
  const [alumnos, setAlumnos] = useState([]);
  const [calificaciones, setCalificaciones] = useState({});
  const [loading, setLoading] = useState(false);

  const sidebarOptions = ["Subir Calificaciones", "Cambiar Contraseña"];

  const API_BASE = "http://localhost:8080/api/profesor";

  const getAuthHeaders = () => ({
    "Authorization": `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json"
  });

  const fetchProfesorInfo = async () => {
    try {
      const response = await fetch(`${API_BASE}/info`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}`);
      }

      const data = await response.json();
      setProfesorInfo(data);
    } catch (err) {
      console.error("Error fetching profesor info:", err);
      setProfesorInfo({
        matricula: user.matricula || "N/A",
        nombreCompleto: user.usuario || "N/A",
        puesto: "PROFESOR"
      });
    }
  };

  const fetchGrupos = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/grupos`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}`);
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

  const fetchAlumnos = async (grupoId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/grupos/${grupoId}/alumnos`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}`);
      }

      const data = await response.json();
      setAlumnos(Array.isArray(data) ? data : []);

      const initialCalifs = {};
      data.forEach(alumno => {
        initialCalifs[alumno.inscripcionId] = "";
      });
      setCalificaciones(initialCalifs);
    } catch (err) {
      console.error("Error fetching alumnos:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar alumnos',
        text: err.message,
        confirmButtonText: 'Volver'
      }).then(() => {
        setSelectedGrupo(null);
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGrupoSelect = (grupo) => {
    setSelectedGrupo(grupo);
    fetchAlumnos(grupo.grupoId);
  };

  const handleCalificacionChange = (inscripcionId, value) => {
    setCalificaciones(prev => ({
      ...prev,
      [inscripcionId]: value
    }));
  };

  const handleSubirCalificaciones = async () => {
    const calificacionesValidas = Object.entries(calificaciones).filter(
      ([_, calif]) => calif && !isNaN(parseFloat(calif)) && parseFloat(calif) >= 0 && parseFloat(calif) <= 100
    );

    if (calificacionesValidas.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin calificaciones',
        text: 'Ingresa al menos una calificación válida (0-100)'
      });
      return;
    }

    const result = await Swal.fire({
      icon: 'question',
      title: '¿Subir calificaciones?',
      text: `Se guardarán ${calificacionesValidas.length} calificación(es)`,
      showCancelButton: true,
      confirmButtonText: 'Sí, guardar',
      cancelButtonText: 'Cancelar'
    });

    if (!result.isConfirmed) return;

    setLoading(true);
    let errorCount = 0;
    let successCount = 0;

    try {
      for (const [inscripcionId, calif] of calificacionesValidas) {
        try {
          const response = await fetch(`${API_BASE}/calificaciones`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({
              inscripcionId: parseInt(inscripcionId),
              calificacion: parseFloat(calif)
            })
          });

          if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || "Error al subir calificación");
          }
          successCount++;
        } catch (err) {
          console.error(`Error subiendo calificación ${inscripcionId}:`, err);
          errorCount++;
        }
      }

      if (errorCount === 0) {
        await Swal.fire({
          icon: 'success',
          title: 'Calificaciones guardadas',
          text: `${successCount} calificación(es) guardada(s) exitosamente`,
          timer: 2000,
          showConfirmButton: false
        });

        const clearedCalifs = {};
        Object.keys(calificaciones).forEach(key => {
          clearedCalifs[key] = "";
        });
        setCalificaciones(clearedCalifs);
      } else {
        Swal.fire({
          icon: 'warning',
          title: 'Guardado parcial',
          html: `<p>Guardadas: ${successCount}</p><p>Errores: ${errorCount}</p>`,
          confirmButtonText: 'Entendido'
        });
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.message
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
    const confirmarPassword = formData.get("confirmarPassword");

    if (nuevaPassword !== confirmarPassword) {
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
      const response = await fetch("http://localhost:8080/api/auth/cambiar-contrasena", {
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
      await fetchProfesorInfo();
      if (activeOption === "Subir Calificaciones") {
        await fetchGrupos();
      }
    };

    const timeoutId = setTimeout(() => {
      initData();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (activeOption === "Subir Calificaciones") {
      setSelectedGrupo(null);
      setAlumnos([]);
      setCalificaciones({});
      fetchGrupos();
    }
  }, [activeOption]);

  const renderContent = () => {
    if (loading && !selectedGrupo) {
      return (
        <div className="content-section">
          <div className="loading">
            <div className="spinner"></div>
            <p>Cargando...</p>
          </div>
        </div>
      );
    }

    switch (activeOption) {
      case "Subir Calificaciones":
        return (
          <div className="content-section">
            <h2>Subir Calificaciones</h2>
            {!selectedGrupo ? (
              <div>
                <h3>Selecciona un Grupo</h3>
                {grupos.length === 0 ? (
                  <div className="empty-state">
                    <p>📚 No tienes grupos asignados</p>
                    <small>Espera a que te asignen grupos</small>
                  </div>
                ) : (
                  <div className="grid grid-2">
                    {grupos.map((grupo) => (
                      <div key={grupo.grupoId} className="card grupo-card">
                        <h3>{grupo.nombreGrupo}</h3>
                        <p><strong>Carrera:</strong> {grupo.carrera}</p>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleGrupoSelect(grupo)}
                        >
                          Seleccionar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="card grupo-card">
                <div className="grupo-header">
                  <h3>{selectedGrupo.nombreGrupo}</h3>
                  <button
                    className="btn"
                    onClick={() => setSelectedGrupo(null)}
                  >
                    ← Volver a Grupos
                  </button>
                </div>

                {loading ? (
                  <div className="loading">
                    <div className="spinner"></div>
                    <p>Cargando alumnos...</p>
                  </div>
                ) : alumnos.length === 0 ? (
                  <div className="empty-state">
                    <p>👥 No hay alumnos inscritos en este grupo</p>
                  </div>
                ) : (
                  <>
                    <div className="alumnos-table">
                      <table>
                        <thead>
                          <tr>
                            <th>Matrícula</th>
                            <th>Nombre</th>
                            <th>Calificación (0-100)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {alumnos.map((alumno) => (
                            <tr key={alumno.inscripcionId}>
                              <td>{alumno.matricula}</td>
                              <td>{alumno.nombreCompleto}</td>
                              <td>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.01"
                                  className="calificacion-input"
                                  value={calificaciones[alumno.inscripcionId] || ""}
                                  onChange={(e) => handleCalificacionChange(alumno.inscripcionId, e.target.value)}
                                  placeholder="0-100"
                                  disabled={loading}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <button
                      className="btn btn-primary mt-4"
                      onClick={handleSubirCalificaciones}
                      disabled={loading}
                    >
                      {loading ? "Guardando..." : "💾 Guardar Calificaciones"}
                    </button>
                  </>
                )}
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
                    name="confirmarPassword"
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
        return null;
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
            <h2>Información del Profesor</h2>
            <div className="user-details">
              {profesorInfo ? (
                <>
                  <p><strong>Número de Empleado:</strong> {profesorInfo.matricula}</p>
                  <p><strong>Nombre:</strong> {profesorInfo.nombreCompleto}</p>
                  <p><strong>Puesto:</strong> {profesorInfo.puesto}</p>
                  <p><strong>Usuario:</strong> {user.usuario}</p>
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
  );
};

export default ProfesorDashboard;