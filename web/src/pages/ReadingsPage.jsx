import { useMemo, useState } from 'react';
import { Activity, Droplets, Waves } from 'lucide-react';
import api from '../api/client';
import useResource from '../hooks/useResource';
import { Card, DataTable, Feedback, PageHeader } from '../components/UI';

const rivers = ['Amazonas', 'Itaya', 'Nanay'];

export default function ReadingsPage() {
  const [filters, setFilters] = useState({ rio: '', desde: '', hasta: '' });
  const [version, setVersion] = useState(0);
  const [level, setLevel] = useState('');
  const [selectedRiver, setSelectedRiver] = useState('Amazonas');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [success, setSuccess] = useState('');

  const query = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
    return params.toString();
  }, [filters]);
  const readings = useResource(`/lecturas${query ? `?${query}` : ''}`, { refreshKey: version });

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage('');
    setSuccess('');
    try {
      const { data } = await api.post('/lecturas', { rio: selectedRiver, nivel_m: Number(level) });
      setSuccess(`Lectura registrada. Se generaron ${data.data.alertas_generadas} alertas para el río ${selectedRiver}.`);
      setLevel('');
      setVersion((value) => value + 1);
    } catch (requestError) {
      setErrorMessage(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    { key: 'fecha_hora', label: 'Fecha y hora', render: (row) => new Date(row.fecha_hora).toLocaleString('es-PE') },
    { key: 'rio', label: 'Río', render: (row) => <span className="river-name"><Waves size={15} />{row.rio}</span> },
    { key: 'nivel_m', label: 'Nivel registrado', render: (row) => <strong>{Number(row.nivel_m).toFixed(2)} m</strong> },
    { key: 'registrado_por_nombre', label: 'Registrado por' }
  ];

  return (
    <div className="page-stack">
      <PageHeader eyebrow="MONITOREO HIDROLÓGICO" title="Lecturas del río" description="Cada lectura actualiza las alertas de los sectores vinculados a ese río." />
      <Card className="form-card">
        <div className="card-heading"><div><p className="eyebrow">NUEVA MEDICIÓN</p><h2>Registrar nivel</h2></div><span className="chart-icon"><Droplets size={18} /></span></div>
        <form className="inline-form reading-form" onSubmit={submit}>
          <label className="field-label">Río<select value={selectedRiver} onChange={(event) => setSelectedRiver(event.target.value)}>{rivers.map((river) => <option key={river}>{river}</option>)}</select></label>
          <label className="field-label">Nivel (m)<input type="number" step="0.01" min="0" max="9999.99" required value={level} onChange={(event) => setLevel(event.target.value)} placeholder="Ej. 115.40" /></label>
          <button className="button button-primary" disabled={saving}>{saving ? 'Registrando…' : 'Registrar lectura'} <Activity size={17} /></button>
        </form>
        {success && <div className="notice-success" role="status">{success}</div>}
        {errorMessage && <div className="notice-error" role="alert">{errorMessage}</div>}
      </Card>

      <Card className="table-card">
        <div className="card-heading readings-heading"><div><p className="eyebrow">HISTORIAL</p><h2>Lecturas registradas</h2></div><div className="filter-group">
          <select aria-label="Filtrar por río" value={filters.rio} onChange={(event) => setFilters({ ...filters, rio: event.target.value })}><option value="">Todos los ríos</option>{rivers.map((river) => <option key={river}>{river}</option>)}</select>
          <input aria-label="Desde" type="date" value={filters.desde} onChange={(event) => setFilters({ ...filters, desde: event.target.value })} />
          <input aria-label="Hasta" type="date" value={filters.hasta} onChange={(event) => setFilters({ ...filters, hasta: event.target.value })} />
        </div></div>
        <Feedback loading={readings.loading} error={readings.error} empty={readings.data?.length === 0 && 'No hay lecturas para esos filtros.'} onRetry={readings.reload}>
          <DataTable columns={columns} rows={readings.data || []} />
        </Feedback>
      </Card>
    </div>
  );
}
