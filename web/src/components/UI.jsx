import { useEffect } from 'react';
import { AlertCircle, LoaderCircle, X } from 'lucide-react';

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </div>
  );
}

export function Card({ children, className = '' }) {
  return <section className={`card ${className}`.trim()}>{children}</section>;
}

const stateLabels = {
  pendiente: 'Pendiente',
  en_atencion: 'En atención',
  atendido: 'Atendido'
};

export function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`}>
      <span className="status-dot" />
      {stateLabels[status] || status}
    </span>
  );
}

export function AlertBadge({ level }) {
  const labels = { roja: 'Alerta roja', naranja: 'Alerta naranja', amarilla: 'Alerta amarilla' };
  return <span className={`alert-badge alert-${level}`}>{labels[level] || level}</span>;
}

export function Feedback({ loading, error, empty, onRetry, children }) {
  if (loading) {
    return (
      <div className="feedback-state" role="status">
        <LoaderCircle className="spin" size={22} />
        <span>Cargando información…</span>
      </div>
    );
  }
  if (error) {
    return (
      <div className="feedback-state feedback-error" role="alert">
        <AlertCircle size={22} />
        <div>
          <strong>No pudimos cargar estos datos</strong>
          <p>{error}</p>
          {onRetry && <button className="button button-outline button-small" onClick={onRetry}>Reintentar</button>}
        </div>
      </div>
    );
  }
  if (empty) {
    return <div className="feedback-state feedback-empty">{empty}</div>;
  }
  return children;
}

export function MetricCard({ label, value, detail, icon: Icon, tone = 'blue' }) {
  return (
    <Card className={`metric-card tone-${tone}`}>
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon">{Icon && <Icon size={19} />}</span>
      </div>
      <strong className="metric-value">{value ?? '—'}</strong>
      {detail && <span className="metric-detail">{detail}</span>}
    </Card>
  );
}

export function DataTable({ columns, rows, rowKey = 'id', onRowClick }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>{columns.map((column) =>           <th key={column.key}>{column.headerRender ? column.headerRender() : column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={row[rowKey] ?? index}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={onRowClick ? 'table-row-clickable' : ''}
            >
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages < 2) return null;
  return (
    <div className="pagination">
      <span>Página {page} de {pages}</span>
      <div>
        <button className="button button-outline button-small" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Anterior
        </button>
        <button className="button button-outline button-small" disabled={page >= pages} onClick={() => onChange(page + 1)}>
          Siguiente
        </button>
      </div>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}
