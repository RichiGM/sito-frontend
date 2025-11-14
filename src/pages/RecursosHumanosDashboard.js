import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import FormInput from "../components/FormInput";
import Swal from 'sweetalert2';
import "./RecursosHumanosDashboard.css";

const RecursosHumanosDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Registrar Profesores");
  const sidebarOptions = ["Registrar Profesores", "Cambiar Contraseña"];

  const [profesores, setProfesores] = useState([]);
  const [profesorForm, setProfesorForm] = useState({
    matricula: "",
    usuario: "",
    contrasena: "",
    nombreCompleto: ""
  });
  const [loading, setLoading] = useState(false);
  const [editando, setEditando] = useState(null);

  const API_BASE = "http://localhost:8080/api/rh";

  const getAuthHeaders = () => ({
    "Authorization": `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json"
  });

  const fetchProfesores = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/profesores`, {
        headers: getAuthHeaders()
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${res.status}`);
      }

      const data = await res.json();
      setProfesores(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching profesores:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar profesores',
        text: err.message,
        confirmButtonText: 'Reintentar'
      }).then((result) => {
        if (result.isConfirmed) {
          fetchProfesores();
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfesorInputChange = (field) => (e) => {
    setProfesorForm({ ...profesorForm, [field]: e.target.value });
  };

  const limpiarForm = () => {
    setProfesorForm({ matricula: "", usuario: "", contrasena: "", nombreCompleto: "" });
    setEditando(null);
  };

  const guardarProfesor = async (e) => {
    e.preventDefault();

    if (!profesorForm.matricula || !profesorForm.usuario || !profesorForm.nombreCompleto) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Por favor llena todos los campos requeridos'
      });
      return;
    }

    if (!editando && !profesorForm.contrasena) {
      Swal.fire({
        icon: 'warning',
        title: 'Falta contraseña',
        text: 'Debes ingresar una contraseña para el nuevo profesor'
      });
      return;
    }

    if (profesorForm.contrasena && profesorForm.contrasena.length < 6) {
      Swal.fire({
        icon: 'warning',
        title: 'Contraseña muy corta',
        text: 'La contraseña debe tener al menos 6 caracteres'
      });
      return;
    }

    setLoading(true);
    try {
      let url, method;

      if (editando) {
        url = `${API_BASE}/profesores/${editando.matricula}`;
        method = "PUT";
      } else {
        url = "http://localhost:8080/api/auth/registrar-profesor";
        method = "POST";
      }

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(profesorForm)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Error ${res.status}`);
      }

      limpiarForm();
      await fetchProfesores();

      Swal.fire({
        icon: 'success',
        title: editando ? 'Profesor actualizado' : 'Profesor registrado',
        text: `El profesor ${profesorForm.nombreCompleto} ha sido ${editando ? 'actualizado' : 'registrado'} exitosamente`,
        timer: 2000,
        showConfirmButton: false
      });

    } catch (err) {
      console.error("Error guardando profesor:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error al guardar',
        text: err.message
      });
    } finally {
      setLoading(false);
    }
  };

  const editarProfesor = (profesor) => {
    setProfesorForm({
      matricula: profesor.matricula,
      usuario: profesor.usuario || profesor.matricula,
      contrasena: "",
      nombreCompleto: profesor.nombreCompleto
    });
    setEditando(profesor);
  };

  const eliminarProfesor = async (matricula, nombreCompleto) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar profesor?',
      html: `<p>¿Estás seguro de eliminar a:</p><p><strong>${nombreCompleto}</strong></p><p>Matrícula: ${matricula}</p>`,
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6'
    });

    if (!result.isConfirmed) return;

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/profesores/${matricula}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${res.status}`);
      }

      await fetchProfesores();

      Swal.fire({
        icon: 'success',
        title: 'Profesor eliminado',
        text: `${nombreCompleto} ha sido eliminado del sistema`,
        timer: 2000,
        showConfirmButton: false
      });

    } catch (err) {
      console.error("Error eliminando profesor:", err);
      Swal.fire({
        icon: 'error',
        title: 'Error al eliminar',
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
      if (activeOption === "Registrar Profesores") {
        await fetchProfesores();
      }
    };

    const timeoutId = setTimeout(() => {
      initData();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (activeOption === "Registrar Profesores") {
      limpiarForm();
      fetchProfesores();
    }
  }, [activeOption]);

  const renderContent = () => {
    if (loading && profesores.length === 0 && activeOption === "Registrar Profesores") {
      return (
        <div className="content-section">
          <div className="loading">
            <div className="spinner"></div>
            <p>Cargando profesores...</p>
          </div>
        </div>
      );
    }

    switch (activeOption) {
      case "Registrar Profesores":
        return (
          <div className="content-section">
            <h2>Gestión de Profesores</h2>
            <div className="grid grid-2">
              <div className="card">
                <h3>{editando ? "Editar Profesor" : "Nuevo Profesor"}</h3>
                <form onSubmit={guardarProfesor}>
                  <FormInput
                    label="Matrícula *"
                    value={profesorForm.matricula}
                    onChange={handleProfesorInputChange("matricula")}
                    placeholder="Ej: 24001900"
                    disabled={editando !== null || loading}
                  />
                  <FormInput
                    label="Usuario *"
                    value={profesorForm.usuario}
                    onChange={handleProfesorInputChange("usuario")}
                    placeholder="Ej: profesor1"
                    disabled={editando !== null || loading}
                  />
                  <FormInput
                    label={editando ? "Contraseña (opcional)" : "Contraseña *"}
                    type="password"
                    value={profesorForm.contrasena}
                    onChange={handleProfesorInputChange("contrasena")}
                    placeholder={editando ? "Dejar vacío para no cambiar" : "Contraseña inicial"}
                    disabled={loading}
                  />
                  <FormInput
                    label="Nombre Completo *"
                    value={profesorForm.nombreCompleto}
                    onChange={handleProfesorInputChange("nombreCompleto")}
                    placeholder="Nombre completo del profesor"
                    disabled={loading}
                  />
                  <div className="row gap">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? "Guardando..." : (editando ? "💾 Actualizar Profesor" : "➕ Registrar Profesor")}
                    </button>
                    {editando && (
                      <button
                        type="button"
                        className="btn"
                        onClick={limpiarForm}
                        disabled={loading}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="card">
                <h3>Profesores Registrados ({profesores.length})</h3>
                {profesores.length === 0 ? (
                  <div className="empty-state">
                    <p>👨‍🏫 No hay profesores registrados</p>
                    <small>Registra el primer profesor usando el formulario</small>
                  </div>
                ) : (
                  <div className="lista-items">
                    {profesores.map((profesor) => (
                      <div key={profesor.matricula} className="item-card">
                        <p><strong>{profesor.matricula}</strong></p>
                        <p>{profesor.nombreCompleto}</p>
                        <p className="item-subtitle">{profesor.puesto}</p>
                        <div className="item-actions">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => editarProfesor(profesor)}
                            disabled={loading}
                          >
                            ✏️ Editar
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => eliminarProfesor(profesor.matricula, profesor.nombreCompleto)}
                            disabled={loading}
                          >
                            🗑️ Eliminar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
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
        <Sidebar options={sidebarOptions} activeOption={activeOption} onOptionSelect={setActiveOption} />
        <div className="dashboard-content">
          <div className="user-info-card">
            <h2>Recursos Humanos</h2>
            <div className="user-details">
              <p><strong>Usuario:</strong> {user.usuario}</p>
              <p><strong>Puesto:</strong> RECURSOS_HUMANOS</p>
            </div>
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default RecursosHumanosDashboard;