import { useState } from 'react';
import { ArrowRight, ClipboardList, FilePlus2, MapPin } from 'lucide-react';
import api from '../api/client';
import useResource from '../hooks/useResource';
import useReportes from '../hooks/useReportes';
import ReportHistory from '../components/ReportHistory';
import { Card, Feedback, PageHeader, Pagination, StatusBadge } from '../components/UI';

const types = [
  ['inundacion', 'Inundación'],
  ['vivienda_afectada', 'Vivienda afectada'],
  ['necesidad_agua', 'Necesidad de agua'],
  ['necesidad_viveres', 'Necesidad de víveres'],
  ['evacuacion', 'Evacuación']
];

export default function NeighborPage() {
  const [values, setValues] = useState({ sector_id: '', tipo: 'inundacion', descripcion: '' });
  const [page, setPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const sectors = useResource('/sectores');
  const reports = useReportes({ page, limit: 10 });

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    setSuccess('');
    try {
      await api.post('/reportes', {
        ...values,
        sector_id: Number(values.sector_id)
      });
      setSuccess('Tu reporte fue enviado. La brigada podrá verlo en su bandeja.');
      setValues({ ...values, descripcion: '' });
      setPage(1);
      reports.reload();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  const items = reports.data?.items || [];
  const pagination = reports.data?.pagination;

  return (
    <div className="page-stack">
      <PageHeader eyebrow="PORTAL VECINAL" title="Mis reportes" description="Cuéntanos qué ocurre en tu sector. El equipo de brigada recibirá la información." />

      <div className="neighbor-layout">
        <Card className="report-form-card">
          <div className="card-heading"><div><p className="eyebrow">NUEVA INCIDENCIA</p><h2>¿Qué está pasando?</h2></div><span className="chart-icon"><FilePlus2 size={18} /></span></div>
          {success && <div className="notice-success" role="status">{success}</div>}
          {formError && <div className="notice-error" role="alert">{formError}</div>}
          <Feedback loading={sectors.loading} error={sectors.error} empty={sectors.data?.length === 0 && 'No hay sectores disponibles para reportar.'} onRetry={sectors.reload}>
            <form className="stacked-form" onSubmit={submit}>
              <label className="field-label">Sector afectado
                <select required value={values.sector_id} onChange={(event) => setValues({ ...values, sector_id: event.target.value })}>
                  <option value="">Selecciona un sector</option>
                  {sectors.data?.map((sector) => <option key={sector.id} value={sector.id}>{sector.nombre} · {sector.distrito}</option>)}
                </select>
              </label>
              <label className="field-label">Tipo de incidencia
                <select value={values.tipo} onChange={(event) => setValues({ ...values, tipo: event.target.value })}>
                  {types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="field-label">Describe la situación
                <textarea required minLength="5" maxLength="5000" rows="5" value={values.descripcion} onChange={(event) => setValues({ ...values, descripcion: event.target.value })} placeholder="Indica qué pasó, cuántas personas necesitan ayuda y cómo podemos encontrarte…" />
              </label>
              <p className="form-hint">Si hay una emergencia inmediata, contacta también a los servicios locales.</p>
              <button className="button button-primary button-wide" disabled={saving || !sectors.data?.length}>{saving ? 'Enviando…' : 'Enviar reporte'} <ArrowRight size={16} /></button>
            </form>
          </Feedback>
        </Card>

        <section className="neighbor-reports">
          <div className="section-title-row"><div><p className="eyebrow">SEGUIMIENTO</p><h2>Reportes enviados</h2></div><span className="table-count">{pagination?.total ?? '—'}</span></div>
          <Feedback loading={reports.loading} error={reports.error} empty={items.length === 0 && <><ClipboardList size={23} /><span>Aún no has enviado reportes.</span></>} onRetry={reports.reload}>
            <div className="neighbor-report-list">
              {items.map((report) => (
                <Card className="neighbor-report-card" key={report.id}>
                  <div className="neighbor-report-head"><span className="report-reference">VR-{String(report.id).padStart(4, '0')}</span><StatusBadge status={report.estado} /></div>
                  <h3>{types.find(([value]) => value === report.tipo)?.[1] || report.tipo}</h3>
                  <p className="neighbor-report-description">{report.descripcion}</p>
                  <div className="neighbor-report-meta"><span><MapPin size={14} /> {report.sector}, {report.distrito}</span><span>{new Date(report.creado_en).toLocaleDateString('es-PE')}</span></div>
                  <ReportHistory reportId={report.id} />
                </Card>
              ))}
            </div>
            <Pagination page={pagination?.page || page} pages={pagination?.pages || 0} onChange={setPage} />
          </Feedback>
        </section>
      </div>
    </div>
  );
}
