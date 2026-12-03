import { useState } from 'react';
import { ChevronDown, ChevronUp, History } from 'lucide-react';
import useResource from '../hooks/useResource';
import { Feedback } from './UI';

export default function ReportHistory({ reportId }) {
  const [open, setOpen] = useState(false);
  const { data, loading, error, reload } = useResource(
    `/reportes/${reportId}/atenciones`,
    { enabled: open }
  );

  return (
    <div className="report-history">
      <button className="history-toggle" onClick={() => setOpen((value) => !value)}>
        <History size={15} /> Historial de atenciones
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && (
        <Feedback loading={loading} error={error} empty={data?.length === 0 && 'Aún no se registran atenciones.'} onRetry={reload}>
          <ol className="timeline">
            {data?.map((item) => (
              <li key={item.id}>
                <span className="timeline-dot" />
                <div><p>{item.accion}</p><span>{item.brigadista} · {new Date(item.fecha_hora).toLocaleString('es-PE')}</span></div>
              </li>
            ))}
          </ol>
        </Feedback>
      )}
    </div>
  );
}
