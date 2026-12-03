import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import AppShell from './components/AppShell';
import { useAuth } from './auth/AuthContext';

const PublicAlertsPage = lazy(() => import('./pages/PublicAlertsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const SectorsPage = lazy(() => import('./pages/SectorsPage'));
const UsersPage = lazy(() => import('./pages/UsersPage'));
const ReadingsPage = lazy(() => import('./pages/ReadingsPage'));
const ReportsInboxPage = lazy(() => import('./pages/ReportsInboxPage'));
const ReportDetailPage = lazy(() => import('./pages/ReportDetailPage'));
const NeighborPage = lazy(() => import('./pages/NeighborPage'));

function PageLoading() {
  return <main className="standalone-page"><div className="feedback-state">Cargando pantalla…</div></main>;
}

function HomeRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  const target = {
    admin: '/admin',
    brigadista: '/brigadista',
    vecino: '/vecino'
  }[user.rol];
  return <Navigate to={target || '/sin-permiso'} replace />;
}

function NoPermissionPage() {
  return (
    <main className="standalone-page">
      <div className="standalone-card">
        <p className="eyebrow">Acceso restringido</p>
        <h1>Sin permiso</h1>
        <p>Tu cuenta no tiene acceso a esta sección.</p>
        <a className="button button-primary" href="/">Volver al inicio</a>
      </div>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="standalone-page">
      <div className="standalone-card">
        <p className="eyebrow">Error 404</p>
        <h1>No encontramos esa página</h1>
        <a className="button button-primary" href="/">Ir a VigíaRío</a>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/" element={<PublicAlertsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/sin-permiso" element={<NoPermissionPage />} />
        <Route path="/inicio" element={<HomeRedirect />} />

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route element={<AppShell />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/sectores" element={<SectorsPage />} />
            <Route path="/admin/usuarios" element={<UsersPage />} />
            <Route path="/admin/lecturas" element={<ReadingsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['brigadista']} />}>
          <Route element={<AppShell />}>
            <Route path="/brigadista" element={<ReportsInboxPage />} />
            <Route path="/brigadista/reportes/:id" element={<ReportDetailPage />} />
            <Route path="/brigadista/lecturas" element={<ReadingsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['vecino']} />}>
          <Route element={<AppShell />}>
            <Route path="/vecino" element={<NeighborPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
