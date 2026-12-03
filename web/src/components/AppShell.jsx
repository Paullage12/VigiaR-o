import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity, AlertTriangle, BarChart3, ClipboardList, Droplets,
  LogOut, Menu, ShieldCheck, Users, Waves, X
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

const navByRole = {
  admin: [
    { to: '/admin', label: 'Panel general', icon: BarChart3, end: true },
    { to: '/admin/sectores', label: 'Sectores', icon: Waves },
    { to: '/admin/usuarios', label: 'Usuarios', icon: Users },
    { to: '/admin/lecturas', label: 'Lecturas del río', icon: Activity }
  ],
  brigadista: [
    { to: '/brigadista', label: 'Bandeja de reportes', icon: ClipboardList, end: true },
    { to: '/brigadista/lecturas', label: 'Registrar lectura', icon: Droplets }
  ],
  vecino: [
    { to: '/vecino', label: 'Mis reportes', icon: ClipboardList, end: true }
  ]
};

const roleLabels = { admin: 'Coordinación', brigadista: 'Brigadista', vecino: 'Vecino' };

export default function AppShell() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú" />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Waves size={22} /></div>
          <div><strong>VigíaRío</strong><span>Alerta y acción</span></div>
          <button className="icon-button sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú"><X size={20} /></button>
        </div>
        <div className="side-caption">ESPACIO DE TRABAJO</div>
        <nav className="side-nav">
          {navByRole[user.rol]?.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="season-note">
            <span className="season-icon"><AlertTriangle size={17} /></span>
            <div><strong>Temporada de creciente</strong><span>Dic — May · Iquitos</span></div>
          </div>
          <button className="logout-button" onClick={signOut}><LogOut size={17} /> Cerrar sesión</button>
        </div>
      </aside>

      <main className="main-column">
        <header className="topbar">
          <button className="icon-button menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Abrir menú"><Menu size={21} /></button>
          <div className="topbar-status"><span className="live-dot" /> Sistema operativo</div>
          <div className="user-chip">
            <span className="avatar">{(user.nombres || 'V').slice(0, 1).toUpperCase()}</span>
            <div><strong>{user.nombres}</strong><span>{roleLabels[user.rol] || user.rol}</span></div>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
        <footer className="app-footer"><ShieldCheck size={14} /> Información para la respuesta comunitaria · Iquitos, Loreto</footer>
      </main>
    </div>
  );
}
