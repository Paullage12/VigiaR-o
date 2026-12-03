import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, CheckCheck, Clock3, Droplets, FileWarning, TrendingUp, Waves } from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts';
import api from '../api/client';
import useResource from '../hooks/useResource';
import { AlertBadge, Card, DataTable, Feedback, MetricCard, PageHeader } from '../components/UI';

const rivers = ['Amazonas', 'Itaya', 'Nanay'];
const stateLabels = { pendiente: 'Pendiente', en_atencion: 'En atención', atendido: 'Atendido' };
const typeLabels = {
  inundacion: 'Inundación',
  vivienda_afectada: 'Vivienda afectada',
  necesidad_agua: 'Necesidad de agua',
  necesidad_viveres: 'Necesidad de víveres',
  evacuacion: 'Evacuación'
};
const riverColors = { Amazonas: '#167d9a', Itaya: '#e49b45', Nanay: '#668c72' };

function useRiverChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all(rivers.map((rio) => api.get('/lecturas', { params: { rio } })))
      .then((responses) => {
        if (!active) return;
        const byRiver = responses.map((response) => response.data.data.slice(0, 15).reverse());
        const rows = Array.from({ length: Math.max(0, ...byRiver.map((items) => items.length)) }, (_, index) => {
          const point = { registro: index + 1 };
          byRiver.forEach((items, riverIndex) => {
            if (items[index]) point[rivers[riverIndex]] = Number(items[index].nivel_m);
          });
          return point;
        });
        setData(rows);
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [version]);

  return { data, loading, error, reload };
}

function countFor(rows = [], key) {
  return Number(rows.find((row) => row.estado === key)?.total || 0);
}

function DashboardReadingsChart() {
  const resource = useRiverChart();
  return (
    <Card className="chart-card">
      <div className="card-heading"><div><p className="eyebrow">MONITOREO DE NIVEL</p><h2>Últimas 15 lecturas por río</h2></div><span className="chart-icon"><Activity size={18} /></span></div>
      <Feedback loading={resource.loading} error={resource.error} empty={resource.data.length === 0 && 'Aún no hay lecturas registradas.'} onRetry={resource.reload}>
        <div className="chart-area">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={resource.data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#e9eef1" vertical={false} />
              <XAxis dataKey="registro" tickLine={false} axisLine={false} tick={{ fill: '#81909a', fontSize: 11 }} />
              <YAxis domain={['auto', 'auto']} tickLine={false} axisLine={false} tick={{ fill: '#81909a', fontSize: 11 }} />
              <Tooltip formatter={(value) => [`${Number(value).toFixed(2)} m`, 'Nivel']} labelFormatter={(value) => `Lectura ${value}`} />
              <Legend />
              {rivers.map((rio) => <Line key={rio} type="monotone" dataKey={rio} stroke={riverColors[rio]} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />)}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Feedback>
    </Card>
  );
}

function TypeStateChart({ rows, loading, error, reload }) {
  const data = useMemo(() => {
    const grouped = new Map();
    (rows || []).forEach((row) => {
      if (!grouped.has(row.tipo)) grouped.set(row.tipo, { tipo: typeLabels[row.tipo] || row.tipo });
      grouped.get(row.tipo)[row.estado] = Number(row.total);
    });
    return [...grouped.values()];
  }, [rows]);

  return (
    <Card className="chart-card">
      <div className="card-heading"><div><p className="eyebrow">ATENCIÓN VECINAL</p><h2>Reportes por tipo y estado</h2></div><span className="chart-icon"><FileWarning size={18} /></span></div>
      <Feedback loading={loading} error={error} empty={data.length === 0 && 'Todavía no hay reportes para graficar.'} onRetry={reload}>
        <div className="chart-area">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 10, left: -18, bottom: 24 }}>
              <CartesianGrid stroke="#e9eef1" vertical={false} />
              <XAxis dataKey="tipo" interval={0} angle={-12} textAnchor="end" height={56} tickLine={false} axisLine={false} tick={{ fill: '#81909a', fontSize: 10 }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#81909a', fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="pendiente" name="Pendiente" fill="#e9a23b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="en_atencion" name="En atención" fill="#2586a0" radius={[4, 4, 0, 0]} />
              <Bar dataKey="atendido" name="Atendido" fill="#56876d" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Feedback>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const stats = useResource('/estadisticas');
  const alerts = useResource('/alertas?activa=true');
  const [sort, setSort] = useState({ key: 'pendientes', direction: 'desc' });

  const sortedSectors = useMemo(() => {
    const rows = [...(stats.data?.sectores || [])];
    return rows.sort((a, b) => {
      const left = a[sort.key] ?? '';
      const right = b[sort.key] ?? '';
      const comparison = typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right), 'es');
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [stats.data?.sectores, sort]);

  function toggleSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc'
    }));
  }

  const sectorColumns = [
    { key: 'sector', label: 'Sector', render: (row) => <><strong>{row.sector}</strong><span className="table-subtext">{row.distrito}</span></> },
    { key: 'rio', label: 'Río' },
    { key: 'total_reportes', label: 'Reportes' },
    { key: 'pendientes', label: 'Pendientes', headerRender: () => <button className="sort-header" onClick={() => toggleSort('pendientes')}>Pendientes <TrendingUp size={13} /></button> },
    { key: 'en_atencion', label: 'En atención' },
    { key: 'atendidos', label: 'Atendidos' },
    { key: 'alerta_activa', label: 'Alerta', render: (row) => row.alerta_activa ? <AlertBadge level={row.alerta_activa} /> : <span className="muted">Sin alerta</span> }
  ];

  const alertCount = (level) => alerts.data?.filter((item) => item.nivel === level).length ?? 0;
  const attendedToday = stats.data?.atendidosHoy;
  const reportStates = stats.data?.porEstado || [];

  return (
    <div className="page-stack">
      <PageHeader eyebrow="CENTRO DE COORDINACIÓN" title="Panel de situación" description="Una vista general de alertas, niveles y atención en los sectores." action={<span className="date-stamp">{new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}</span>} />

      <Feedback loading={stats.loading || alerts.loading} error={stats.error || alerts.error} onRetry={() => { stats.reload(); alerts.reload(); }}>
        <div className="metric-grid metric-grid-four">
          <MetricCard label="Alertas rojas activas" value={alertCount('roja')} icon={AlertTriangle} tone="red" detail="Riesgo alto" />
          <MetricCard label="Alertas naranjas activas" value={alertCount('naranja')} icon={Waves} tone="orange" detail="Atención preventiva" />
          <MetricCard label="Reportes pendientes" value={countFor(reportStates, 'pendiente')} icon={Clock3} tone="gold" detail="Esperando brigada" />
          <MetricCard label="Atendidos hoy" value={attendedToday ?? 0} icon={CheckCheck} tone="green" detail="Acciones registradas hoy" />
        </div>
        <div className="alert-summary-line">
          <span><i className="alert-dot alert-dot-yellow" /> {alertCount('amarilla')} alertas amarillas</span>
          <span><i className="alert-dot alert-dot-orange" /> {alertCount('naranja')} naranjas</span>
          <span><i className="alert-dot alert-dot-red" /> {alertCount('roja')} rojas</span>
        </div>
      </Feedback>

      <div className="dashboard-chart-grid">
        <DashboardReadingsChart />
        <TypeStateChart rows={stats.data?.porTipoYEstado} loading={stats.loading} error={stats.error} reload={stats.reload} />
      </div>

      <Card className="table-card">
        <div className="card-heading">
          <div><p className="eyebrow">VISTA OPERATIVA</p><h2>Resumen por sector</h2><p className="card-subtitle">Usa el encabezado “Pendientes” para ordenar los sectores.</p></div>
          <span className="table-count">{stats.data?.sectores?.length ?? 0} sectores</span>
        </div>
        <Feedback loading={stats.loading} error={stats.error} empty={stats.data?.sectores?.length === 0 && 'No hay sectores registrados.'} onRetry={stats.reload}>
          <DataTable columns={sectorColumns} rows={sortedSectors} />
        </Feedback>
      </Card>

      <Card className="table-card">
        <div className="card-heading"><div><p className="eyebrow">TIEMPOS DE RESPUESTA</p><h2>Promedio hasta la primera atención</h2></div><span className="chart-icon"><Clock3 size={18} /></span></div>
        <Feedback loading={stats.loading} error={stats.error} empty={stats.data?.tiempoPromedioAtencion?.length === 0 && 'Aún no hay reportes con atenciones registradas.'} onRetry={stats.reload}>
          <DataTable
            columns={[
              { key: 'tipo', label: 'Tipo de reporte', render: (row) => typeLabels[row.tipo] || row.tipo },
              { key: 'reportes_con_atencion', label: 'Con atención' },
              { key: 'minutos_promedio', label: 'Promedio en minutos', render: (row) => `${Number(row.minutos_promedio).toLocaleString('es-PE')} min` },
              { key: 'horas_promedio', label: 'Promedio en horas', render: (row) => `${Number(row.horas_promedio).toLocaleString('es-PE')} h` }
            ]}
            rows={stats.data?.tiempoPromedioAtencion || []}
          />
        </Feedback>
      </Card>
    </div>
  );
}
