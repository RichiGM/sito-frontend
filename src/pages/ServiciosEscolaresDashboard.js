import { useEffect, useRef, useState, useCallback } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import FormInput from "../components/FormInput";
import "./ServiciosEscolaresDashboard.css";
import Swal from 'sweetalert2';

const API = "http://localhost:8080/api";

const ServiciosEscolaresDashboard = ({ user, onLogout }) => {
  const [activeOption, setActiveOption] = useState("Alumnos");
  const sidebarOptions = ["Alumnos", "Registrar Grupos", "Gestionar Grupos"];

  const fetchJSON = useCallback(async (url, opts = {}) => {
    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...opts.headers,
    };
    const r = await fetch(url, { ...opts, headers });
    const t = await r.text();
    let data;
    try {
      data = t ? JSON.parse(t) : null;
    } catch {
      throw new Error(t);
    }
    if (!r.ok) throw new Error(data?.error || data?.message || r.statusText);
    return data;
  }, []);

  const carreras = [
    { value: "ISC", label: "ISC" },
    { value: "IC", label: "IC" },
    { value: "IIND", label: "IIND" },
    { value: "IEL", label: "IEL" },
  ];

  const [alumnoForm, setAlumnoForm] = useState({
    matricula: "",
    usuario: "",
    nombre: "",
    carrera: "",
    contrasena: ""
  });
  const [alumnos, setAlumnos] = useState([]);
  const [alumnoQuery, setAlumnoQuery] = useState("");
  const alumnoOriginalRef = useRef(null);

  const cargarAlumnos = useCallback(async (q = "") => {
    try {
      const url = q ? `${API}/servicios/alumnos?q=${encodeURIComponent(q)}` : `${API}/servicios/alumnos`;
      const data = await fetchJSON(url);
      setAlumnos(data || []);
    } catch (error) {
      console.error("Error cargando alumnos:", error);
      setAlumnos([]);
    }
  }, [fetchJSON]);

  useEffect(() => { cargarAlumnos(); }, [cargarAlumnos]);
  useEffect(() => {
    const t = setTimeout(() => { cargarAlumnos(alumnoQuery); }, 300);
    return () => clearTimeout(t);
  }, [alumnoQuery, cargarAlumnos]);

  const handleAlumnoInputChange = (f) => (e) =>
    setAlumnoForm((s) => ({ ...s, [f]: e.target.value }));

  const limpiarAlumnoForm = () => {
    setAlumnoForm({ matricula: "", usuario: "", nombre: "", carrera: "", contrasena: "" });
    alumnoOriginalRef.current = null;
  };

  const resetAlumnoForm = () => {
    if (alumnoOriginalRef.current) {
      setAlumnoForm({ ...alumnoOriginalRef.current, contrasena: "" });
    }
  };

  const seleccionarAlumno = (a) => {
    const snap = {
      matricula: a.matricula,
      usuario: a.usuario || a.matricula,
      nombre: a.nombreCompleto,
      carrera: a.carrera
    };
    alumnoOriginalRef.current = snap;
    setAlumnoForm({ ...snap, contrasena: "" });
  };

  const crearAlumno = async (e) => {
    e.preventDefault();
    try {
      const body = {
        matricula: alumnoForm.matricula,
        usuario: alumnoForm.usuario || alumnoForm.matricula,
        nombreCompleto: alumnoForm.nombre,
        carrera: alumnoForm.carrera,
        contrasena: alumnoForm.contrasena || alumnoForm.matricula,
      };
      await fetchJSON(`${API}/auth/registrar-alumno`, {
        method: "POST",
        body: JSON.stringify(body)
      });
      limpiarAlumnoForm();
      await cargarAlumnos(alumnoQuery);
      Swal.fire({ icon: 'success', title: 'Éxito', text: 'Alumno creado' });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
  };

  const modificarAlumno = async (e) => {
    e.preventDefault();
    if (!alumnoForm.matricula) return;
    try {
      const payload = {
        nombreCompleto: alumnoForm.nombre,
        carrera: alumnoForm.carrera
      };
      await fetchJSON(`${API}/servicios/alumnos/${alumnoForm.matricula}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      if (alumnoForm.contrasena) {
        await fetchJSON(`${API}/auth/cambiar-contrasena`, {
          method: "PUT",
          body: JSON.stringify({
            usuario: alumnoForm.usuario || alumnoForm.matricula,
            contrasenaActual: alumnoForm.contrasena,
            nuevaContrasena: alumnoForm.contrasena,
          }),
        });
      }

      await cargarAlumnos(alumnoQuery);
      Swal.fire({ icon: 'success', title: 'Éxito', text: 'Alumno modificado' });
      limpiarAlumnoForm();
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
  };

  const modoEditarAlumno = Boolean(alumnoOriginalRef.current);

  const [grupoForm, setGrupoForm] = useState({ nombre_grupo: "", carrera: "", profesor_matricula: "" });
  const [grupos, setGrupos] = useState([]);
  const [gruposQuery, setGruposQuery] = useState("");
  const [expand, setExpand] = useState(new Set());

  const cargarGrupos = useCallback(async (q = "") => {
    try {
      const url = q ? `${API}/servicios/grupos?q=${encodeURIComponent(q)}` : `${API}/servicios/grupos`;
      const data = await fetchJSON(url);
      setGrupos(data || []);
    } catch (error) {
      console.error("Error cargando grupos:", error);
      setGrupos([]);
    }
  }, [fetchJSON]);

  useEffect(() => {
    if (activeOption === "Gestionar Grupos" || activeOption === "Registrar Grupos") {
      cargarGrupos();
    }
  }, [cargarGrupos, activeOption]);

  useEffect(() => {
    const t = setTimeout(() => { cargarGrupos(gruposQuery); }, 300);
    return () => clearTimeout(t);
  }, [gruposQuery, cargarGrupos]);

  const refreshGestionarGrupos = useCallback(async () => {
    try {
      const lista = await fetchJSON(
        gruposQuery ? `${API}/servicios/grupos?q=${encodeURIComponent(gruposQuery)}` : `${API}/servicios/grupos`
      );
      setGrupos(lista || []);

      for (const id of Array.from(expand)) {
        try {
          const det = await fetchJSON(`${API}/servicios/grupos/${id}`);
          setGrupos((gs) =>
            gs.map((g) =>
              g.grupoId === id
                ? {
                  ...g,
                  _detalle: det,
                  profesor_nombre: det?.grupo?.profesorNombre ?? g.profesor_nombre,
                }
                : g
            )
          );
        } catch (error) {
          console.error("Error cargando detalle del grupo:", error);
        }
      }
    } catch (error) {
      console.error("Error refrescando grupos:", error);
    }
  }, [fetchJSON, gruposQuery, expand]);

  useEffect(() => {
    if (activeOption === "Gestionar Grupos") {
      refreshGestionarGrupos();
    }
  }, [activeOption, refreshGestionarGrupos]);

  const handleGrupoInputChange = (f) => (e) =>
    setGrupoForm((s) => ({ ...s, [f]: e.target.value }));

  const crearGrupo = async (e) => {
    e.preventDefault();
    try {
      await fetchJSON(`${API}/servicios/grupos`, {
        method: "POST",
        body: JSON.stringify({
          nombreGrupo: grupoForm.nombre_grupo,
          carrera: grupoForm.carrera,
          profesorMatricula: grupoForm.profesor_matricula,
        })
      });
      setGrupoForm({ nombre_grupo: "", carrera: "", profesor_matricula: "" });
      await cargarGrupos(gruposQuery);
      Swal.fire({ icon: 'success', title: 'Éxito', text: 'Grupo creado' });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
  };

  const toggleExpand = async (id) => {
    const next = new Set(expand);
    if (next.has(id)) {
      next.delete(id);
      setExpand(next);
      return;
    }
    try {
      const detalle = await fetchJSON(`${API}/servicios/grupos/${id}`);
      setGrupos((gs) => gs.map((g) => (g.grupoId === id ? { ...g, _detalle: detalle } : g)));
      next.add(id);
      setExpand(next);
    } catch (error) {
      console.error("Error cargando detalle:", error);
    }
  };

  const [editModeGrupoId, setEditModeGrupoId] = useState(null);
  const [editGrupoState, setEditGrupoState] = useState({ nombre_grupo: "", carrera: "", profesor_matricula: "" });

  const [profQuery, setProfQuery] = useState("");
  const [profesores, setProfesores] = useState([]);
  const [profSelId, setProfSelId] = useState(null);

  const [alumnosQuery2, setAlumnosQuery2] = useState("");
  const [alumnos2, setAlumnos2] = useState([]);
  const [alumnoSelIds, setAlumnoSelIds] = useState(new Set());

  const cargarProfes = useCallback(async (q = "") => {
    try {
      const url = q ? `${API}/servicios/profesores?q=${encodeURIComponent(q)}` : `${API}/servicios/profesores`;
      const data = await fetchJSON(url);
      setProfesores(data || []);
    } catch (error) {
      console.error("Error cargando profesores:", error);
      setProfesores([]);
    }
  }, [fetchJSON]);

  const cargarAlumnos2 = useCallback(async (q = "") => {
    try {
      const url = q ? `${API}/servicios/alumnos?q=${encodeURIComponent(q)}` : `${API}/servicios/alumnos`;
      const data = await fetchJSON(url);
      setAlumnos2(data || []);
    } catch (error) {
      console.error("Error cargando alumnos:", error);
      setAlumnos2([]);
    }
  }, [fetchJSON]);

  useEffect(() => {
    const t = setTimeout(() => { cargarProfes(profQuery); }, 300);
    return () => clearTimeout(t);
  }, [profQuery, cargarProfes]);

  useEffect(() => {
    const t = setTimeout(() => { cargarAlumnos2(alumnosQuery2); }, 300);
    return () => clearTimeout(t);
  }, [alumnosQuery2, cargarAlumnos2]);

  const entrarEditarGrupo = async (g) => {
    try {
      const d = await fetchJSON(`${API}/servicios/grupos/${g.grupoId}`);
      setEditModeGrupoId(g.grupoId);
      setEditGrupoState({
        nombre_grupo: d.grupo?.nombreGrupo || g.nombreGrupo || "",
        carrera: d.grupo?.carrera || g.carrera || "",
        profesor_matricula: d.grupo?.profesorMatricula || g.profesorMatricula || "",
      });
      setProfSelId(d.grupo?.profesorMatricula || g.profesorMatricula || null);
      setAlumnoSelIds(new Set((d.alumnos || []).map((a) => a.matricula)));
      await cargarProfes();
      await cargarAlumnos2();
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
  };

  const salirEditarGrupo = () => {
    setEditModeGrupoId(null);
    setEditGrupoState({ nombre_grupo: "", carrera: "", profesor_matricula: "" });
    setProfSelId(null);
    setAlumnoSelIds(new Set());
    setProfesores([]);
    setAlumnos2([]);
  };

  const toggleAlumnoEdit = (matricula) => {
    const next = new Set(alumnoSelIds);
    next.has(matricula) ? next.delete(matricula) : next.add(matricula);
    setAlumnoSelIds(next);
  };

  const guardarEdicionGrupo = async () => {
    const gid = editModeGrupoId;
    try {
      await fetchJSON(`${API}/servicios/grupos/${gid}`, {
        method: "PUT",
        body: JSON.stringify({
          nombreGrupo: editGrupoState.nombre_grupo,
          carrera: editGrupoState.carrera,
          profesorMatricula: profSelId,
        }),
      });

      if (profSelId != null) {
        await fetchJSON(`${API}/servicios/grupos/${gid}/profesor`, {
          method: "POST",
          body: JSON.stringify({ profesorMatricula: profSelId }),
        });
      }

      const alumnosArray = Array.from(alumnoSelIds);
      for (const matricula of alumnosArray) {
        try {
          await fetchJSON(`${API}/servicios/inscripciones`, {
            method: "POST",
            body: JSON.stringify({
              grupoId: gid,
              alumnoMatricula: matricula
            }),
          });
        } catch (error) {
          console.log("Alumno ya inscrito:", error.message);
        }
      }

      await refreshGestionarGrupos();
      setExpand((prev) => {
        const n = new Set(prev);
        n.delete(gid);
        return n;
      });
      Swal.fire({ icon: 'success', title: 'Éxito', text: 'Grupo actualizado' });
      salirEditarGrupo();
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
  };

  const renderAlumnos = () => (
    <div className="content-section">
      <h2>Alumnos</h2>
      <div className="grid grid-2">
        <div className="card">
          <h3>{modoEditarAlumno ? "Editar Alumno" : "Nuevo Alumno"}</h3>
          <form onSubmit={modoEditarAlumno ? modificarAlumno : crearAlumno}>
            <FormInput
              label="Matrícula"
              value={alumnoForm.matricula}
              onChange={handleAlumnoInputChange("matricula")}
              placeholder="Ej: 2024001234"
              disabled={modoEditarAlumno}
            />
            <FormInput
              label="Usuario"
              value={alumnoForm.usuario}
              onChange={handleAlumnoInputChange("usuario")}
              placeholder="Usuario para login"
              disabled={modoEditarAlumno}
            />
            <FormInput
              label="Nombre"
              value={alumnoForm.nombre}
              onChange={handleAlumnoInputChange("nombre")}
              placeholder="Nombre completo"
            />
            <FormInput
              label="Carrera"
              type="select"
              value={alumnoForm.carrera}
              onChange={handleAlumnoInputChange("carrera")}
              options={carreras}
            />
            <FormInput
              label="Contraseña (opcional)"
              value={alumnoForm.contrasena}
              onChange={handleAlumnoInputChange("contrasena")}
              placeholder={`Default: ${alumnoForm.matricula || "(matrícula)"}`}
            />
            <div className="row gap">
              <button type="submit" className="btn btn-primary">
                {modoEditarAlumno ? "Modificar Alumno" : "Registrar Alumno"}
              </button>
              <button type="button" className="btn" onClick={resetAlumnoForm} disabled={!modoEditarAlumno}>
                Resetear
              </button>
              <button type="button" className="btn" onClick={limpiarAlumnoForm}>
                Limpiar
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h3>Buscar</h3>
          <input
            className="form-input"
            placeholder="Nombre o matrícula"
            value={alumnoQuery}
            onChange={(e) => setAlumnoQuery(e.target.value)}
          />
          <div className="lista-items">
            {alumnos.map((a) => (
              <div
                key={a.matricula}
                className={`item-card ${alumnoOriginalRef.current?.matricula === a.matricula ? "selected" : ""}`}
                onClick={() => seleccionarAlumno(a)}
              >
                <p><strong>{a.matricula}</strong></p>
                <p>{a.nombreCompleto}</p>
                <p className="item-subtitle">{a.carrera}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderRegistrarGrupos = () => (
    <div className="content-section">
      <h2>Registrar Grupos</h2>
      <div className="card">
        <h3>Nuevo Grupo</h3>
        <form onSubmit={crearGrupo}>
          <FormInput
            label="Nombre del Grupo"
            value={grupoForm.nombre_grupo}
            onChange={handleGrupoInputChange("nombre_grupo")}
            placeholder="Ej: A1-ISC"
          />
          <FormInput
            label="Carrera"
            type="select"
            value={grupoForm.carrera}
            onChange={handleGrupoInputChange("carrera")}
            options={carreras}
          />
          <FormInput
            label="Matrícula del Profesor"
            value={grupoForm.profesor_matricula}
            onChange={handleGrupoInputChange("profesor_matricula")}
            placeholder="Ej: 24001900"
          />
          <button type="submit" className="btn btn-primary">Registrar Grupo</button>
        </form>
      </div>
    </div>
  );

  const renderGestionarGrupos = () => (
    <div className="content-section">
      <h2>Gestionar Grupos</h2>

      {!editModeGrupoId ? (
        <>
          <div className="card">
            <input
              className="form-input"
              placeholder="Buscar por nombre, carrera o periodo"
              value={gruposQuery}
              onChange={(e) => setGruposQuery(e.target.value)}
            />
          </div>

          <div className="card">
            {grupos.map((g) => (
              <div key={g.grupoId} className="grupo-card" onClick={() => toggleExpand(g.grupoId)}>
                <div className="grupo-header">
                  <div>
                    <strong>{g.nombreGrupo}</strong>
                    <span className="grupo-subtitle">
                      {" "}· {g.carrera}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn"
                    onClick={(e) => { e.stopPropagation(); entrarEditarGrupo(g); }}
                  >
                    Editar
                  </button>
                </div>

                {expand.has(g.grupoId) && (
                  <div className="grupo-detalle">
                    <div className="grupo-meta">
                      <div className="meta-badge">Profesor</div>
                      <div className="meta-value">{g.profesor_nombre || g.profesorMatricula || "Sin profesor"}</div>
                    </div>

                    <div className="grupo-meta mt">
                      <div className="meta-badge">Alumnos</div>
                      {g._detalle?.alumnos?.length ? (
                        <div className="pill-list">
                          {g._detalle.alumnos.map((a) => (
                            <span key={a.matricula} className="pill">
                              {a.nombreCompleto}
                              <span className="pill-sub">({a.matricula})</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="muted">Sin alumnos asignados</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="card fade-in">
          <h3>Editar Grupo</h3>

          <div className="grid grid-3">
            <FormInput
              label="Nombre"
              value={editGrupoState.nombre_grupo}
              onChange={(e) => setEditGrupoState({ ...editGrupoState, nombre_grupo: e.target.value })}
            />
            <FormInput
              label="Carrera"
              type="select"
              value={editGrupoState.carrera}
              onChange={(e) => setEditGrupoState({ ...editGrupoState, carrera: e.target.value })}
              options={carreras}
            />
            <FormInput
              label="Matrícula Profesor"
              value={profSelId || ""}
              onChange={(e) => setProfSelId(e.target.value)}
              placeholder="Matrícula del profesor"
            />
          </div>

          <div className="grid grid-2 mt">
            <div className="card light">
              <label className="form-label">Profesor</label>
              <input
                className="form-input"
                placeholder="Buscar profesor"
                value={profQuery}
                onChange={(e) => setProfQuery(e.target.value)}
              />
              <div className="tile-grid">
                {profesores.map((p) => (
                  <div
                    key={p.matricula}
                    className={`tile ${profSelId === p.matricula ? "tile-on" : ""}`}
                    onClick={() => setProfSelId(p.matricula)}
                    title={p.nombreCompleto}
                  >
                    <div className="tile-title">{p.nombreCompleto}</div>
                    <div className="tile-sub">{p.matricula}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card light">
              <label className="form-label">Alumnos</label>
              <input
                className="form-input"
                placeholder="Buscar alumnos"
                value={alumnosQuery2}
                onChange={(e) => setAlumnosQuery2(e.target.value)}
              />
              <div className="chiplist">
                {alumnos2.map((a) => {
                  const on = alumnoSelIds.has(a.matricula);
                  return (
                    <button
                      key={a.matricula}
                      type="button"
                      className={`chip2 ${on ? "chip2-on" : ""}`}
                      onClick={() => toggleAlumnoEdit(a.matricula)}
                      title={`${a.nombreCompleto} (${a.matricula})`}
                    >
                      {a.nombreCompleto} <span className="chip2-sub">({a.matricula})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="row gap mt">
            <button type="button" className="btn" onClick={salirEditarGrupo}>Cancelar</button>
            <button type="button" className="btn btn-primary" onClick={guardarEdicionGrupo}>Guardar</button>
          </div>
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeOption) {
      case "Alumnos": return renderAlumnos();
      case "Registrar Grupos": return renderRegistrarGrupos();
      case "Gestionar Grupos": return renderGestionarGrupos();
      default: return null;
    }
  };

  return (
    <div className="dashboard">
      <Navbar user={user} onLogout={onLogout} />
      <div className="dashboard-container">
        <Sidebar options={sidebarOptions} activeOption={activeOption} onOptionSelect={setActiveOption} />
        <div className="dashboard-content">
          <div className="user-info-card">
            <h2>Servicios Escolares</h2>
            <div className="user-details">
              <p><strong>Nombre:</strong> {user.usuario}</p>
            </div>
          </div>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default ServiciosEscolaresDashboard;