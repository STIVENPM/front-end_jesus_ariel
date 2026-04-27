function fieldValue(field, value) {
  if (value !== undefined && value !== null) {
    return value;
  }

  return field.defaultValue ?? '';
}

function readValue(value, field) {
  if (value === '') {
    return field.required ? value : null;
  }

  if (field.type === 'number' || field.valueType === 'number') {
    return Number(value);
  }

  if (field.type === 'boolean') {
    return value === 'true';
  }

  return typeof value === 'string' ? value.trim() : value;
}

export function FormRenderer({
  fields,
  values,
  submitLabel,
  loading,
  onCancel,
  onSubmit
}) {
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {};

    for (const field of fields) {
      payload[field.name] = readValue(formData.get(field.name), field);
    }

    onSubmit(payload);
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      {fields.map((field) => {
        const value = String(fieldValue(field, values[field.name]));

        return (
          <label className="field" key={field.name}>
            <span>{field.label}</span>
            {field.type === 'select' || field.type === 'boolean' ? (
              <select
                name={field.name}
                defaultValue={value}
                required={Boolean(field.required)}
                disabled={loading}
              >
                {!field.required ? <option value="">Sin valor</option> : null}
                {(field.type === 'boolean'
                  ? [
                      { value: 'true', label: 'Si' },
                      { value: 'false', label: 'No' }
                    ]
                  : field.options || []
                ).map((option) => (
                  <option key={`${field.name}-${option.value}`} value={String(option.value)}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                key={`${field.name}-${value}`}
                name={field.name}
                type={field.type || 'text'}
                defaultValue={value}
                required={Boolean(field.required)}
                maxLength={field.maxLength}
                min={field.min}
                step={field.step}
                disabled={loading}
              />
            )}
          </label>
        );
      })}

      <div className="form-actions">
        <button className="button primary" type="submit" disabled={loading}>
          {loading ? 'Guardando...' : submitLabel}
        </button>
        <button className="button secondary" type="button" onClick={onCancel} disabled={loading}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
