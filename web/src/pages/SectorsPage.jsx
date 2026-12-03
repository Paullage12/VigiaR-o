import { useState } from 'react';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import useResource from '../hooks/useResource';
import { Card, DataTable, Feedback, Modal, PageHeader } from '../components/UI';

const emptySector = { nombre: '', distrito: '', rio: 'Amazonas', cota_m: '', latitud: '', longitud: '' };

export default function SectorsPage() {
  const { data: sectors, loading, error, reload } = useResource('/sectores');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState(emptySector);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  function openForm(sector) {
    setEditing(sector || null);
    setModalOpen(true);
    setValues(sector ? {
      nombre: sector.nombre,
      distrito: sector.distrito,
      rio: sector.rio,
      cota_m: sector.cota_m,
      latitud: sector.latitud ?? '',
      longitud: sector.longitud ?? ''
    } : emptySector);
    setFormError('');
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    const body = {
      ...values,
      cota_m: Number(values.cota_m),
      latitud: values.latitud === '' ? null : Number(values.latitud),
      longitud: values.longitud === '' ? null : Number(values.longitud)
    };
    try {
      if (editing) await api.put(`/sectores/${editing.id}`, body);
      else await api.post('/sectores', body);
      setModalOpen(false);
      setNotice(editing ? 'Sector actualizado.' : 'Sector creado.');
      reload();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeSector(sector) {
    if (!window.confirm(`¿Eliminar ${sector.nombre}? Esta acción no se puede deshacer.`)) return;
    setActionError('');
    try {
      await api.delete(`/sectores/${sector.id}`);
      setNotice('Sector eliminado.');
      reload();
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  const columns = [
    { key: 'nombre', label: 'Sector', render: (row) => <><strong>{row.nombre}</strong><span className="table-subtext">{row.distrito}</span></> },
    { key: 'rio', label: 'Río' },
    { key: 'cota_m', label: 'Cota del terreno', render: (row) => `${Number(row.cota_m).toFixed(2)} m` },
    { key: 'ubicacion', label: 'Ubicación', render: (row) => row.latitud && row.longitud ? <span className="location-value"><MapPin size={14} /> {Number(row.latitud).toFixed(3)}, {Number(row.longitud).toFixed(3)}</span> : '—' },
    { key: 'actions', label: '', render: (row) => <div className="table-actions"><button className="icon-button" aria-label={`Editar ${row.nombre}`} onClick={() => openForm(row)}><Pencil size={16} /></button><button className="icon-button icon-danger" aria-label={`Eliminar ${row.nombre}`} onClick={() => removeSector(row)}><Trash2 size={16} /></button></div> }
  ];

  return (
    <div className="page-stack">
      <PageHeader eyebrow="ADMINISTRACIÓN" title="Sectores" description="Mantén actualizadas las zonas, sus ríos y cotas de terreno." action={<button className="button button-primary" onClick={() => openForm(null)}><Plus size={17} /> Nuevo sector</button>} />
      {notice && <div className="notice-success" role="status">{notice}<button onClick={() => setNotice('')}>Cerrar</button></div>}
      {actionError && <div className="notice-error" role="alert">{actionError}</div>}
      <Card className="table-card">
        <div className="card-heading"><div><p className="eyebrow">MAPA DE COBERTURA</p><h2>Sectores registrados</h2></div><span className="table-count">{sectors?.length ?? 0} zonas</span></div>
        <Feedback loading={loading} error={error} empty={sectors?.length === 0 && 'No hay sectores registrados.'} onRetry={reload}>
          <DataTable columns={columns} rows={sectors || []} />
        </Feedback>
      </Card>

      {modalOpen && (
        <Modal title={editing ? 'Editar sector' : 'Nuevo sector'} onClose={() => setModalOpen(false)}>
          <form className="form-grid" onSubmit={submit}>
            {formError && <div className="notice-error form-span">{formError}</div>}
            <label className="field-label form-span">Nombre del sector<input required maxLength="100" value={values.nombre} onChange={(event) => setValues({ ...values, nombre: event.target.value })} /></label>
            <label className="field-label">Distrito<input required maxLength="60" value={values.distrito} onChange={(event) => setValues({ ...values, distrito: event.target.value })} /></label>
            <label className="field-label">Río<select value={values.rio} onChange={(event) => setValues({ ...values, rio: event.target.value })}><option>Amazonas</option><option>Itaya</option><option>Nanay</option></select></label>
            <label className="field-label">Cota (m)<input type="number" step="0.01" min="0" max="9999.99" required value={values.cota_m} onChange={(event) => setValues({ ...values, cota_m: event.target.value })} /></label>
            <label className="field-label">Latitud<input type="number" step="any" min="-90" max="90" value={values.latitud} onChange={(event) => setValues({ ...values, latitud: event.target.value })} /></label>
            <label className="field-label">Longitud<input type="number" step="any" min="-180" max="180" value={values.longitud} onChange={(event) => setValues({ ...values, longitud: event.target.value })} /></label>
            <div className="form-actions form-span"><button type="button" className="button button-outline" onClick={() => setModalOpen(false)}>Cancelar</button><button className="button button-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar sector'}</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
