import "./Navbar.css"

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h2>SITO</h2>
          <span className="navbar-subtitle">Sistema Integral de Tecnología Organizacional</span>
        </div>
        <div className="navbar-user">
          <span className="user-info">
            {user.usuario} - {user.role.replace("-", " ").toUpperCase()}
          </span>
          <button className="btn btn-danger" onClick={onLogout}>
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
