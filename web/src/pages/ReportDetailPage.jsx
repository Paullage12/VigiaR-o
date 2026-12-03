import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, Waves } from 'lucide-react';
import api from '../api/client';
import useResource from '../hooks/useResource';
import ReportHistory from '../components/ReportHistory';
import { Card, Feedback, PageHeader, StatusBadge } from '../components/UI';

const typeLabels = {
  inundacion: 'Inundación',
  vivienda_afectada: 'Vivienda afectada',
  necesidad_agua: 'Necesidad de agua',
  necesidad_viveres: 'Necesidad de víveres',
  evacuacion: 'Evacuación'
};

export default function ReportDetailPage() {
  const { id } = useParams();
  const report = useResource(`/reportes/${id}`);
  const history = useResource(`/reportes/${id}/atenciones`);
  const [action, setAction] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [success, setSuccess] = useState('');
  const nextStatus = report.data?.estado === 'pendiente'
    ? 'en_atencion'
    : report.data?.estado === 'en_atencion' ? 'atendido' : null;
  const nextLabel = nextStatus === 'en_atencion' ? 'Marcar en atención' : 'Marcar atendido';

  async function submit(event) {
    event.preventDefault();
    if (!nextStatus) return;
    setSaving(true);
    setErrorMessage('');
    setSuccess('');
    try {
      await api.patch(`/reportes/${id}/estado`, { estado: nextStatus, accion: action });
      setAction('');
      setSuccess(`Reporte actualizado: ${nextStatus === 'atendido' ? 'atendido' : 'en atención'}.`);
      report.reload();
      history.reload();
    } catch (requestError) {
      setErrorMessage(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-stack">
      <Link to="/brigadista" className="back-link back-link-inline"><ArrowLeft size={16} /> Volver a la bandeja</Link>
      <PageHeader eyebrow="DETALLE DE INCIDENCIA" title={`Reporte VR-${String(id).padStart(4, '0')}`} description="Revisa el contexto y registra cada acción de atención." />
      <Feedback loading={report.loading} error={report.error} onRetry={report.reload}>
        {report.data && (
          <div className="detail-grid">
            <div className="detail-main">
              <Card className="report-detail-card">
                <div className="report-detail-top"><StatusBadge status={report.data.estado} /><span className="detail-created">{new Date(report.data.creado_en).toLocaleString('es-PE')}</span></div>
                <p className="eyebrow">{typeLabels[report.data.tipo] || report.data.tipo}</p>
                <h2>{report.data.descripcion}</h2>
                <div className="detail-facts"><span><MapPin size={16} /> {report.data.sector}, {report.data.distrito}</span><span><Waves size={16} /> Reportado por vecino</span></div>
                {report.data.foto_url && <a className="photo-link" href={report.data.foto_url} target="_blank" rel="noreferrer">Ver fotografía adjunta <ArrowRight size={14} /></a>}
              </Card>
              <Card className="table-card">
                <div className="card-heading"><div><p className="eyebrow">BITÁCORA</p><h2>Historial de atención</h2></div></div>
                <Feedback loading={history.loading} error={history.error} empty={history.data?.length === 0 && 'Aún no se registran acciones.'} onRetry={history.reload}>
                  <ol className="timeline">
                    {history.data?.map((item) => <li key={item.id}><span className="timeline-dot" /><div><p>{item.accion}</p><span>{item.brigadista} · {new Date(item.fecha_hora).toLocaleString('es-PE')}</span></div></li>)}
                  </ol>
                </Feedback>
              </Card>
            </div>
            <aside className="detail-side">
              <Card className="action-card">
                <p className="eyebrow">ACCIÓN DE BRIGADA</p>
                <h2>{nextStatus ? 'Registrar atención' : 'Reporte completado'}</h2>
                {success && <div className="notice-success" role="status">{success}</div>}
                {errorMessage && <div className="notice-error" role="alert">{errorMessage}</div>}
                {nextStatus ? (
                  <form onSubmit={submit}>
                    <label className="field-label">Nota de la acción<textarea required minLength="3" maxLength="255" rows="4" value={action} onChange={(event) => setAction(event.target.value)} placeholder="Describe qué hizo la brigada…" /></label>
                    <button className="button button-primary button-wide" disabled={saving}>{saving ? 'Guardando…' : nextLabel} <ArrowRight size={16} /></button>
                    <p className="form-hint">El estado y la nota se guardan juntos.</p>
                  </form>
                ) : <div className="completed-note"><CheckCircle2 size={20} /><span>El reporte llegó al último estado del flujo.</span></div>}
              </Card>
            </aside>
          </div>
        )}
      </Feedback>
    </div>
  );
}
