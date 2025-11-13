import { useState, useEffect } from "react";
import Login from "./pages/Login";
import AlumnoDashboard from "./pages/AlumnoDashboard";
import ProfesorDashboard from "./pages/ProfesorDashboard";
import ServiciosEscolaresDashboard from "./pages/ServiciosEscolaresDashboard";
import RecursosHumanosDashboard from "./pages/RecursosHumanosDashboard";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState("login");

  // Este useEffect revisa si hay una sesión activa al recargar la página
  useEffect(() => {
    document.title = "SITO MEJORADO";

    // Busca el usuario en localStorage
    const loggedInUserJSON = localStorage.getItem("user");
    if (loggedInUserJSON) {
      const userFound = JSON.parse(loggedInUserJSON);
      // Si lo encuentra, actualiza el estado para restaurar la sesión
      setUser(userFound);
      setCurrentView(userFound.role);
    }
  }, []); // El array vacío [] hace que esto se ejecute solo una vez al cargar

  const handleLogin = (userData) => {
    setUser(userData);
    setCurrentView(userData.role);
    // Guarda el usuario en localStorage para persistir la sesión
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView("login");
    // Elimina el usuario de localStorage al cerrar sesión
    localStorage.removeItem("user");
  };

  const renderCurrentView = () => {
    // Esta lógica de renderizado ya funciona bien con el estado persistente
    switch (currentView) {
      case "login":
        return <Login onLogin={handleLogin} />;

      case "alumno":
        return user && user.role === "alumno" ? (
          <AlumnoDashboard user={user} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        );

      case "profesor":
        return user && user.role === "profesor" ? (
          <ProfesorDashboard user={user} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        );

      case "servicios_escolares":
        return user && user.role === "servicios_escolares" ? (
          <ServiciosEscolaresDashboard user={user} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        );

      case "recursos_humanos":
        return user && user.role === "recursos_humanos" ? (
          <RecursosHumanosDashboard user={user} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        );

      default:
        return <Login onLogin={handleLogin} />;
    }
  };

  return <div className="App">{renderCurrentView()}</div>;
}

export default App;