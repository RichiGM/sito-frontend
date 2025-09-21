import { useState } from "react"
import "./Sidebar.css"

const Sidebar = ({ options, activeOption, onOptionSelect }) => {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <div className={`sidebar ${isOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <button className="sidebar-toggle" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? "←" : "→"}
      </button>

      <div className="sidebar-content">
        <h3 className="sidebar-title">Opciones</h3>
        <ul className="sidebar-menu">
          {options.map((option, index) => (
            <li key={index}>
              <button
                className={`sidebar-option ${activeOption === option ? "active" : ""}`}
                onClick={() => onOptionSelect(option)}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default Sidebar
