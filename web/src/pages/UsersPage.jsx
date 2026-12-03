import { useMemo, useState } from 'react';
import { ShieldCheck, UserRound, Users } from 'lucide-react';
import api from '../api/client';
import useResource from '../hooks/useResource';
import { Card, DataTable, Feedback, PageHeader } from '../components/UI';

const roleLabels = { admin: 'Admin', brigadista: 'Brigadista', vecino: 'Vecino' };

export default function UsersPage() {
  const [role, setRole] = useState('');
  const [version, setVersion] = useState(0);
  const query = useMemo(() => role ? `?rol=${encodeURIComponent(role)}` : '', [role]);
  const users = useResource(`/usuarios${query}`, { refreshKey: version });
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');

  async function updateUser(user, changes) {
    setMessage('');
    setActionError('');
    try {
      await api.patch(`/usuarios/${user.id}`, changes);
      setMessage(`Se actualizó la cuenta de ${user.nombres}.`);
      setVersion((value) => value + 1);
    } catch (requestError) {
      setActionError(requestError.message);
    }
  }

  const columns = [
    { key: 'nombres', label: 'Usuario', render: (row) => <div className="user-table-cell"><span className="avatar avatar-soft"><UserRound size={16} /></span><span><strong>{row.nombres}</strong><span className="table-subtext">{row.email}</span></span></div> },
    { key: 'rol', label: 'Rol', render: (row) => <select className="table-select" aria-label={`Rol de ${row.nombres}`} value={row.rol} onChange={(event) => updateUser(row, { rol: event.target.value })}>{Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select> },
    { key: 'activo', label: 'Cuenta', render: (row) => <span className={`account-state ${row.activo ? 'account-active' : 'account-inactive'}`}><i />{row.activo ? 'Activa' : 'Desactivada'}</span> },
    { key: 'action', label: 'Acción', render: (row) => <button className={`button button-small ${row.activo ? 'button-outline' : 'button-soft-green'}`} onClick={() => updateUser(row, { activo: !row.activo })}>{row.activo ? 'Desactivar' : 'Activar'}</button> }
  ];

  return (
    <div className="page-stack">
      <PageHeader eyebrow="ADMINISTRACIÓN" title="Gestión de usuarios" description="Administra roles y acceso de las cuentas de VigíaRío." />
      {message && <div className="notice-success" role="status">{message}</div>}
      {actionError && <div className="notice-error" role="alert">{actionError}</div>}
      <div className="management-note"><ShieldCheck size={18} /><span>El registro público crea cuentas de vecino. Solo coordinación puede cambiar roles.</span></div>
      <Card className="table-card">
        <div className="card-heading users-heading"><div><p className="eyebrow">CUENTAS DE LA PLATAFORMA</p><h2>Usuarios</h2></div><label className="filter-compact"><Users size={15} /><select value={role} onChange={(event) => setRole(event.target.value)}><option value="">Todos los roles</option><option value="admin">Admin</option><option value="brigadista">Brigadista</option><option value="vecino">Vecino</option></select></label></div>
        <Feedback loading={users.loading} error={users.error} empty={users.data?.length === 0 && 'No hay usuarios que coincidan con el filtro.'} onRetry={users.reload}>
          <DataTable columns={columns} rows={users.data || []} />
        </Feedback>
      </Card>
    </div>
  );
}
