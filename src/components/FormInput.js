const FormInput = ({ label, type = "text", value, onChange, placeholder, options = [] }) => {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {type === "select" ? (
        <select className="form-select" value={value} onChange={onChange}>
          <option value="">{placeholder}</option>
          {options.map((option, index) => (
            <option key={index} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input type={type} className="form-input" value={value} onChange={onChange} placeholder={placeholder} />
      )}
    </div>
  )
}

export default FormInput
