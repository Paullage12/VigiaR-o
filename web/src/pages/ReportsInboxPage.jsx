import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Filter, RotateCcw } from 'lucide-react';
import useResource from '../hooks/useResource';
import useReportes from '../hooks/useReportes';
import { Card, DataTable, Feedback, Pagination, PageHeader, StatusBadge } from '../components/UI';

const types = [
  ['inundacion', 'Inundación'],
  ['vivienda_afectada', 'Vivienda afectada'],
  ['necesidad_agua', 'Necesidad de agua'],
  ['necesidad_viveres', 'Necesidad de víveres'],
  ['evacuacion', 'Evacuación']
];

export default function ReportsInboxPage() {
  const [filters, setFilters] = useState({ estado: '', tipo: '', sector: '', page: 1, limit: 10 });
  const reports = useReportes(filters);
  const sectors = useResource('/sectores');
  const pagination = reports.data?.pagination;
  const rows = reports.data?.items || [];

  const columns = useMemo(() => [
    { key: 'id', label: 'Reporte', render: (row) => <Link className="report-link" to={`/brigadista/reportes/${row.id}`}>VR-{String(row.id).padStart(4, '0')} <ArrowUpRight size={14} /></Link> },
    { key: 'tipo', label: 'Tipo', render: (row) => types.find(([value]) => value === row.tipo)?.[1] || row.tipo },
    { key: 'sector', label: 'Sector', render: (row) => <><strong>{row.sector}</strong><span className="table-subtext">{row.distrito}</span></> },
    { key: 'creado_en', label: 'Recibido', render: (row) => new Date(row.creado_en).toLocaleString('es-PE') },
    { key: 'estado', label: 'Estado', render: (row) => <StatusBadge status={row.estado} /> },
    { key: 'open', label: '', render: (row) => <Link className="table-open-link" to={`/brigadista/reportes/${row.id}`}>Atender <ArrowUpRight size={14} /></Link> }
  ], []);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));
  }

  function resetFilters() {
    setFilters({ estado: '', tipo: '', sector: '', page: 1, limit: 10 });
  }

  return (
    <div className="page-stack">
      <PageHeader eyebrow="OPERACIÓN EN CAMPO" title="Bandeja de reportes" description="Prioriza incidencias y registra cada acción de la brigada." action={<span className="table-count">{pagination?.total ?? '—'} reportes</span>} />
      <Card className="filter-card">
        <div className="filter-title"><Filter size={16} /><strong>Filtrar reportes</strong></div>
        <div className="filter-group report-filters">
          <select aria-label="Filtrar por estado" value={filters.estado} onChange={(event) => updateFilter('estado', event.target.value)}><option value="">Todos los estados</option><option value="pendiente">Pendiente</option><option value="en_atencion">En atención</option><option value="atendido">Atendido</option></select>
          <select aria-label="Filtrar por tipo" value={filters.tipo} onChange={(event) => updateFilter('tipo', event.target.value)}><option value="">Todos los tipos</option>{types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          <select aria-label="Filtrar por sector" value={filters.sector} onChange={(event) => updateFilter('sector', event.target.value)}><option value="">Todos los sectores</option>{sectors.data?.map((sector) => <option key={sector.id} value={sector.id}>{sector.nombre}</option>)}</select>
          <button className="button button-outline button-small" onClick={resetFilters}><RotateCcw size={14} /> Limpiar</button>
        </div>
        {sectors.error && <p className="inline-error">{sectors.error}</p>}
      </Card>

      <Card className="table-card">
        <div className="card-heading"><div><p className="eyebrow">SEGUIMIENTO</p><h2>Incidencias recibidas</h2></div></div>
        <Feedback loading={reports.loading || sectors.loading} error={reports.error || sectors.error} empty={rows.length === 0 && 'No hay reportes que coincidan con los filtros.'} onRetry={() => { reports.reload(); sectors.reload(); }}>
          <DataTable columns={columns} rows={rows} />
          <Pagination page={pagination?.page || 1} pages={pagination?.pages || 0} onChange={(page) => setFilters((current) => ({ ...current, page }))} />
        </Feedback>
      </Card>
    </div>
  );
}
