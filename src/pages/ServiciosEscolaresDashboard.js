import { useEffect, useRef, useState, useCallback } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import FormInput from "../components/FormInput";
import "./ServiciosEscolaresDashboard.css";
import Swal from 'sweetalert2';

const API = "http://10.16.3.152:3001";

const ServiciosEscolaresDashboard = ({ user, onLogout }) => {
  // Sidebar
  const [activeOption, setActiveOption] = useState("Alumnos");
  const sidebarOptions = ["Alumnos", "Registrar Grupos", "Gestionar Grupos"];

  const fetchJSON = useCallback(async (url, opts) => {
    const r = await fetch(url, opts);
    const t = await r.text();
    let data;
    try { data = JSON.parse(t || "null"); } catch { throw new Error(t); }
    if (!r.ok) throw new Error(data?.error || r.statusText);
    return data;
  }, []);

  // ===== catálogo carreras =====
  const carreras = [
    { value: "ISC", label: "ISC" },
    { value: "IC", label: "IC" },
    { value: "IIND", label: "IIND" },
    { value: "IEL", label: "IEL" },
  ];

  // ===== ALUMNOS =====
  const [alumnoForm, setAlumnoForm] = useState({ id: null, matricula: "", nombre: "", carrera: "", contrasena: "" });
  const [alumnos, setAlumnos] = useState([]);
  const [alumnoQuery, setAlumnoQuery] = useState("");
  const alumnoOriginalRef = useRef(null);

  const cargarAlumnos = useCallback(async (q = "") => {
    const url = q ? `${API}/alumnos?q=${encodeURIComponent(q)}` : `${API}/alumnos`;
    setAlumnos(await fetchJSON(url));
  }, [fetchJSON]);

  useEffect(() => { cargarAlumnos(); }, [cargarAlumnos]);
  useEffect(() => {
    const t = setTimeout(() => { cargarAlumnos(alumnoQuery); }, 300);
    return () => clearTimeout(t);
  }, [alumnoQuery, cargarAlumnos]);

  const handleAlumnoInputChange = (f) => (e) =>
    setAlumnoForm((s) => ({ ...s, [f]: e.target.value }));

  const limpiarAlumnoForm = () => {
    setAlumnoForm({ id: null, matricula: "", nombre: "", carrera: "", contrasena: "" });
    alumnoOriginalRef.current = null;
  };

  const resetAlumnoForm = () => {
    if (alumnoOriginalRef.current) {
      setAlumnoForm({ ...alumnoOriginalRef.current, contrasena: "" });
    }
  };

  const seleccionarAlumno = (a) => {
    const snap = { id: a.id, matricula: a.matricula, nombre: a.nombre, carrera: a.carrera };
    alumnoOriginalRef.current = snap;
    setAlumnoForm({ ...snap, contrasena: "" });
  };

  const crearAlumno = async (e) => {
    e.preventDefault();
    const body = {
      matricula: alumnoForm.matricula,
      nombre: alumnoForm.nombre,
      carrera: alumnoForm.carrera,
    };
    if (alumnoForm.contrasena) body.contrasena = alumnoForm.contrasena; // default = matricula en API
    await fetchJSON(`${API}/alumnos`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    limpiarAlumnoForm();
    await cargarAlumnos(alumnoQuery);
    Swal.fire({ icon: 'success', title: 'Éxito', text: 'Alumno creado' });
  };

  const modificarAlumno = async (e) => {
    e.preventDefault();
    if (!alumnoForm.id) return;
    const payload = { nombre: alumnoForm.nombre, carrera: alumnoForm.carrera };
    if (alumnoForm.contrasena) {
      payload.nuevaContrasena = alumnoForm.contrasena;
      payload.usuario = alumnoForm.matricula;
    }
    await fetchJSON(`${API}/alumnos/${alumnoForm.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    await cargarAlumnos(alumnoQuery);
    Swal.fire({ icon: 'success', title: 'Éxito', text: 'Alumno modificado' });
    limpiarAlumnoForm();
  };

  const modoEditarAlumno = Boolean(alumnoForm.id);

  // ===== GRUPOS =====
  const [grupoForm, setGrupoForm] = useState({ nombre_grupo: "", carrera: "", periodo: "" });
  const [grupos, setGrupos] = useState([]);
  const [gruposQuery, setGruposQuery] = useState("");
  const [expand, setExpand] = useState(new Set());

  const cargarGrupos = useCallback(async (q = "") => {
    const url = q ? `${API}/grupos?q=${encodeURIComponent(q)}` : `${API}/grupos`;
    setGrupos(await fetchJSON(url));
  }, [fetchJSON]);

  useEffect(() => { cargarGrupos(); }, [cargarGrupos]);
  useEffect(() => {
    const t = setTimeout(() => { cargarGrupos(gruposQuery); }, 300);
    return () => clearTimeout(t);
  }, [gruposQuery, cargarGrupos]);

  // Refresca la vista de "Gestionar Grupos" (sin F5) y rehidrata los grupos desplegados
  const refreshGestionarGrupos = useCallback(async () => {
    // fuerza sync con la DB externa (ignora error si el endpoint no existe)
    await fetchJSON(`${API}/profesores/sync`, { method: "POST" }).catch(() => { });
    // recarga la lista base (respeta el query actual)
    const lista = await fetchJSON(
      gruposQuery ? `${API}/grupos?q=${encodeURIComponent(gruposQuery)}` : `${API}/grupos`
    );
    setGrupos(lista);

    // rehidrata detalle de los grupos que están desplegados
    for (const id of Array.from(expand)) {
      const det = await fetchJSON(`${API}/grupos/${id}`);
      setGrupos((gs) =>
        gs.map((g) =>
          g.id === id
            ? {
              ...g,
              _detalle: det,
              profesor_nombre: det?.grupo?.profesor_nombre ?? g.profesor_nombre,
            }
            : g
        )
      );
    }
  }, [fetchJSON, gruposQuery, expand]);

  // Cuando entras a "Gestionar Grupos", refresca todo y rehidrata desplegados
  useEffect(() => {
    if (activeOption === "Gestionar Grupos") {
      refreshGestionarGrupos();
    }
  }, [activeOption, refreshGestionarGrupos]);


  const handleGrupoInputChange = (f) => (e) =>
    setGrupoForm((s) => ({ ...s, [f]: e.target.value }));

  const crearGrupo = async (e) => {
    e.preventDefault();
    await fetchJSON(`${API}/grupos`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(grupoForm) });
    setGrupoForm({ nombre_grupo: "", carrera: "", periodo: "" });
    await cargarGrupos(gruposQuery);
    Swal.fire({ icon: 'success', title: 'Éxito', text: 'Grupo creado' });
  };


  const toggleExpand = async (id) => {
    const next = new Set(expand);
    if (next.has(id)) { next.delete(id); setExpand(next); return; }
    const detalle = await fetchJSON(`${API}/grupos/${id}`);
    setGrupos((gs) => gs.map((g) => (g.id === id ? { ...g, _detalle: detalle } : g)));
    next.add(id);
    setExpand(next);
  };

  // ===== Editar grupo (pantalla dedicada) =====
  const [editModeGrupoId, setEditModeGrupoId] = useState(null);
  const [editGrupoState, setEditGrupoState] = useState({ nombre_grupo: "", carrera: "", periodo: "" });

  // Profesores (IDs)
  const [profQuery, setProfQuery] = useState("");
  const [profesores, setProfesores] = useState([]); // {id, nombre}
  const [profSelId, setProfSelId] = useState(null);

  // Alumnos selección múltiple
  const [alumnosQuery2, setAlumnosQuery2] = useState("");
  const [alumnos2, setAlumnos2] = useState([]);
  const [alumnoSelIds, setAlumnoSelIds] = useState(new Set());

  const cargarProfes = useCallback(async (q = "") => {
    const url = q ? `${API}/profesores?q=${encodeURIComponent(q)}` : `${API}/profesores`;
    setProfesores(await fetchJSON(url));
  }, [fetchJSON]);

  const cargarAlumnos2 = useCallback(async (q = "") => {
    const url = q ? `${API}/alumnos?q=${encodeURIComponent(q)}` : `${API}/alumnos`;
    setAlumnos2(await fetchJSON(url));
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
    const d = await fetchJSON(`${API}/grupos/${g.id}`);
    setEditModeGrupoId(g.id);
    setEditGrupoState({
      nombre_grupo: d.grupo?.nombre_grupo || "",
      carrera: d.grupo?.carrera || "",
      periodo: d.grupo?.periodo || "",
    });
    setProfSelId(d.grupo?.profesor_id ?? null);
    setAlumnoSelIds(new Set((d.alumnos || []).map((a) => a.id)));
    await cargarProfes();
    await cargarAlumnos2();
  };

  const salirEditarGrupo = () => {
    setEditModeGrupoId(null);
    setEditGrupoState({ nombre_grupo: "", carrera: "", periodo: "" });
    setProfSelId(null);
    setAlumnoSelIds(new Set());
    setProfesores([]);
    setAlumnos2([]);
  };

  const toggleAlumnoEdit = (id) => {
    const next = new Set(alumnoSelIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setAlumnoSelIds(next);
  };

       const guardarEdicionGrupo = async () => {
       const gid = editModeGrupoId;
       // 1) actualizar datos base
       await fetchJSON(`${API}/grupos/${gid}`, {
         method: "PUT",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(editGrupoState),
       });
       // 2) profesor (por id si está seleccionado)
       if (profSelId != null) {
         await fetchJSON(`${API}/grupos/${gid}/profesor`, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({ profesorId: profSelId }),
         });
       }


    // 3) alumnos
       await fetchJSON(`${API}/grupos/${gid}/alumnos`, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ alumnosIds: Array.from(alumnoSelIds) }),
       });
       // 4) refrescar todo (lista + detalle de desplegados) y plegar el editado
       await refreshGestionarGrupos();
       setExpand((prev) => {
         const n = new Set(prev);
         n.delete(gid);
         return n;
       });
       Swal.fire({ icon: 'success', title: 'Éxito', text: 'Grupo actualizado' });
       salirEditarGrupo();
     };
     

  // ===== UI =====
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
            <FormInput label="Nombre" value={alumnoForm.nombre} onChange={handleAlumnoInputChange("nombre")} placeholder="Nombre completo" />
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
                key={a.id}
                className={`item-card ${alumnoForm.id === a.id ? "selected" : ""}`}
                onClick={() => seleccionarAlumno(a)}
              >
                <p><strong>{a.matricula}</strong></p>
                <p>{a.nombre}</p>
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
            label="Periodo"
            value={grupoForm.periodo}
            onChange={handleGrupoInputChange("periodo")}
            placeholder="Ej: 2025-1"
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
              <div key={g.id} className="grupo-card" onClick={() => toggleExpand(g.id)}>
                <div className="grupo-header">
                  <div>
                    <strong>{g.nombre_grupo}</strong>
                    <span className="grupo-subtitle">
                      {" "}· {g.carrera}{g.periodo ? ` · ${g.periodo}` : ""}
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

                {expand.has(g.id) && (
                  <div className="grupo-detalle">
                    <div className="grupo-meta">
                      <div className="meta-badge">Profesor</div>
                      <div className="meta-value">{g.profesor_nombre || "Sin profesor"}</div>
                    </div>

                    <div className="grupo-meta mt">
                      <div className="meta-badge">Alumnos</div>
                      {g._detalle?.alumnos?.length ? (
                        <div className="pill-list">
                          {g._detalle.alumnos.map((a) => (
                            <span key={a.id} className="pill">
                              {a.nombre}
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
              label="Periodo"
              value={editGrupoState.periodo}
              onChange={(e) => setEditGrupoState({ ...editGrupoState, periodo: e.target.value })}
            />
          </div>

          <div className="grid grid-2 mt">
            {/* Profesor (tiles) */}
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
                    key={p.id}
                    className={`tile ${profSelId === p.id ? "tile-on" : ""}`}
                    onClick={() => setProfSelId(p.id)}
                    title={p.nombre}
                  >
                    <div className="tile-title">{p.nombre}</div>
                    <div className="tile-sub">ID: {p.id}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alumnos (chips) */}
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
                  const on = alumnoSelIds.has(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      className={`chip2 ${on ? "chip2-on" : ""}`}
                      onClick={() => toggleAlumnoEdit(a.id)}
                      title={`${a.nombre} (${a.matricula})`}
                    >
                      {a.nombre} <span className="chip2-sub">({a.matricula})</span>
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