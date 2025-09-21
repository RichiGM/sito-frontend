import { useState, useEffect } from "react"
import Login from "./pages/Login"
import AlumnoDashboard from "./pages/AlumnoDashboard"
import ProfesorDashboard from "./pages/ProfesorDashboard"
import ServiciosEscolaresDashboard from "./pages/ServiciosEscolaresDashboard"
import RecursosHumanosDashboard from "./pages/RecursosHumanosDashboard"
import "./App.css"

function App() {
  const [user, setUser] = useState(null)
  const [currentView, setCurrentView] = useState("login")

  useEffect(() => {
    document.title = "SITO MEJORADO"
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    setCurrentView(userData.role)
  }

  const handleLogout = () => {
    setUser(null)
    setCurrentView("login")
  }

  const renderCurrentView = () => {
    if (!user && currentView !== "login") {
      setCurrentView("login")
    }

    switch (currentView) {
      case "login":
        return <Login onLogin={handleLogin} />

      case "alumno":
        return user && user.role === "alumno" ? (
          <AlumnoDashboard user={user} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        )

      case "profesor":
        return user && user.role === "profesor" ? (
          <ProfesorDashboard user={user} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        )

      case "servicios_escolares":
        return user && user.role === "servicios_escolares" ? (
          <ServiciosEscolaresDashboard user={user} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        )

      case "recursos_humanos":
        return user && user.role === "recursos_humanos" ? (
          <RecursosHumanosDashboard user={user} onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        )

      default:
        return <Login onLogin={handleLogin} />
    }
  }

  return <div className="App">{renderCurrentView()}</div>
}

export default App