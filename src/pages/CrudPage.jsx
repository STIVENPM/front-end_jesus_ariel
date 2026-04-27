import React, { useEffect, useMemo, useState } from '../vendor/react.js';
import { FormRenderer } from '../components/FormRenderer.jsx';
import { TableRenderer } from '../components/TableRenderer.jsx';
import { lavaderoApi } from '../services/api.js';

export function CrudPage({ config }) {
  const [rows, setRows] = useState([]);
  const [supportData, setSupportData] = useState({});
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function rowId(row) {
    return row[config.idKey || 'id'];
  }

  async function load() {
    setLoading(true);
    setError('');

    try {
      const nextSupportData = config.loadSupportData ? await config.loadSupportData() : {};
      const nextRows = await lavaderoApi.list(config.resource);
      setSupportData(nextSupportData);
      setRows(nextRows);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setEditing(null);
    setMessage('');
    setError('');
    setQuery('');
    load();
  }, [config]);

  const fields = useMemo(
    () => (typeof config.fields === 'function' ? config.fields(supportData) : config.fields),
    [config, supportData]
  );

  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return rows;
    }

    return rows.filter((row) =>
      config.columns.some((column) =>
        String(row[column.key] ?? '')
          .toLowerCase()
          .includes(normalized)
      )
    );
  }, [config.columns, query, rows]);

  async function handleSubmit(payload) {
    setSaving(true);
    setError('');
    setMessage('');

    try {
      if (editing) {
        await lavaderoApi.update(config.resource, rowId(editing), payload);
        setMessage('Registro actualizado.');
      } else {
        await lavaderoApi.create(config.resource, payload);
        setMessage('Registro guardado.');
      }

      setEditing(null);
      await load();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    if (!window.confirm('Eliminar este registro?')) {
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      await lavaderoApi.remove(config.resource, rowId(row));
      setMessage('Registro eliminado.');
      await load();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setSaving(false);
    }
  }

  function renderStatus() {
    if (loading) {
      return 'Cargando...';
    }

    if (error) {
      return error;
    }

    if (message) {
      return message;
    }

    if (query.trim()) {
      return `${filteredRows.length} de ${rows.length} registros`;
    }

    return `${rows.length} registros`;
  }

  const statusClassName = `status-line${error ? ' error' : ''}${!error && message ? ' success' : ''}`;

  return (
    <section className="crud-page">
      <div className="section-header">
        <h2>{config.title}</h2>
        <button
          className="button primary"
          type="button"
          onClick={() => {
            setEditing(null);
            setMessage('');
            setError('');
          }}
          disabled={saving}
        >
          Nuevo
        </button>
      </div>

      <div className={statusClassName}>{renderStatus()}</div>

      <div className="toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="Buscar"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <FormRenderer
        fields={fields}
        values={editing || config.defaultValues || {}}
        submitLabel={editing ? 'Actualizar' : 'Guardar'}
        loading={saving}
        onCancel={() => {
          setEditing(null);
          setError('');
        }}
        onSubmit={handleSubmit}
      />

      <TableRenderer
        columns={config.columns}
        rows={filteredRows}
        loading={saving}
        onEdit={(row) => {
          setEditing(row);
          setError('');
          setMessage('');
        }}
        onDelete={handleDelete}
      />
    </section>
  );
}
