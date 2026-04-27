import React, { useMemo, useState } from './vendor/react.js';
import { CrudPage } from './pages/CrudPage.jsx';
import { API_BASE, lavaderoApi } from './services/api.js';

const money = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0
});

function formatDate(value) {
  if (!value) {
    return '';
  }

  return new Date(value).toLocaleString('es-CO');
}

const resources = [
  {
    key: 'usuarios',
    tab: 'Usuarios',
    title: 'Usuarios',
    resource: 'usuarios',
    idKey: 'idUsuario',
    fields: [
      { name: 'nombre', label: 'Nombre', required: true, maxLength: 100 },
      { name: 'correo', label: 'Correo', type: 'email', required: true, maxLength: 100 },
      { name: 'contrasena', label: 'Contrasena', type: 'password', required: true, maxLength: 255 }
    ],
    columns: [
      { key: 'nombre', label: 'Nombre' },
      { key: 'correo', label: 'Correo' }
    ]
  },
  {
    key: 'vehiculos',
    tab: 'Vehiculos',
    title: 'Vehiculos',
    resource: 'vehiculos',
    idKey: 'idVehiculo',
    async loadSupportData() {
      const usuarios = await lavaderoApi.list('usuarios');
      return { usuarios };
    },
    fields(data) {
      const usuarios = data.usuarios || [];

      return [
        { name: 'placa', label: 'Placa', required: true, maxLength: 10 },
        { name: 'marca', label: 'Marca', maxLength: 50 },
        {
          name: 'usuarioId',
          label: 'Usuario',
          type: 'select',
          required: true,
          options: usuarios.map((usuario) => ({
            value: usuario.idUsuario,
            label: usuario.nombre
          }))
        }
      ];
    },
    columns: [
      { key: 'placa', label: 'Placa' },
      { key: 'marca', label: 'Marca' },
      { key: 'usuarioNombre', label: 'Usuario' }
    ]
  },
  {
    key: 'servicios',
    tab: 'Servicios',
    title: 'Servicios',
    resource: 'servicios',
    idKey: 'idServicio',
    async loadSupportData() {
      const vehiculos = await lavaderoApi.list('vehiculos');
      return { vehiculos };
    },
    fields(data) {
      const vehiculos = data.vehiculos || [];

      return [
        { name: 'tipoLavado', label: 'Tipo lavado', required: true, maxLength: 50 },
        { name: 'precio', label: 'Precio', type: 'number', required: true, min: 0, step: '0.01' },
        { name: 'fecha', label: 'Fecha', type: 'datetime-local' },
        {
          name: 'vehiculoId',
          label: 'Vehiculo',
          type: 'select',
          required: true,
          options: vehiculos.map((vehiculo) => ({
            value: vehiculo.idVehiculo,
            label: `${vehiculo.placa} - ${vehiculo.marca || 'Sin marca'}`
          }))
        }
      ];
    },
    columns: [
      { key: 'tipoLavado', label: 'Tipo lavado' },
      { key: 'precio', label: 'Precio', format: (value) => money.format(value) },
      { key: 'fecha', label: 'Fecha', format: formatDate },
      { key: 'vehiculoPlaca', label: 'Vehiculo' },
      { key: 'usuarioNombre', label: 'Usuario' }
    ]
  }
];

export function App() {
  const [activeKey, setActiveKey] = useState(resources[0].key);
  const activeResource = useMemo(
    () => resources.find((resource) => resource.key === activeKey) || resources[0],
    [activeKey]
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Lavadero</div>
        <span className="api-badge">{API_BASE}</span>
      </header>

      <nav className="tabs" aria-label="Recursos">
        {resources.map((resource) => (
          <button
            key={resource.key}
            type="button"
            className={resource.key === activeKey ? 'active' : ''}
            onClick={() => setActiveKey(resource.key)}
          >
            {resource.tab}
          </button>
        ))}
      </nav>

      <main className="main-panel">
        <CrudPage config={activeResource} />
      </main>
    </div>
  );
}
