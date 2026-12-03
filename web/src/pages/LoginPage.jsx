import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Waves } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

const homeByRole = { admin: '/admin', brigadista: '/brigadista', vecino: '/vecino' };

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(values);
      navigate(location.state?.from || homeByRole[user.rol] || '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link className="auth-brand" to="/"><span className="brand-mark"><Waves size={21} /></span> VigíaRío</Link>
        <div className="auth-aside-copy"><p className="eyebrow eyebrow-light">COMUNIDAD PREPARADA</p><h1>La información<br />también salva.</h1><p>Conectamos reportes vecinales con las brigadas que responden en territorio.</p></div>
        <span className="auth-aside-foot">Amazonas · Itaya · Nanay</span>
      </section>
      <section className="auth-form-side">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Volver a alertas</Link>
        <form className="auth-form" onSubmit={submit}>
          <p className="eyebrow">BIENVENIDO DE VUELTA</p>
          <h2>Iniciar sesión</h2>
          <p className="auth-subtitle">Ingresa con la cuenta de tu comunidad.</p>
          {location.state?.notice && <div className="notice-success">{location.state.notice}</div>}
          {error && <div className="notice-error" role="alert">{error}</div>}
          <label className="field-label">Correo electrónico
            <input type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="nombre@correo.com" />
          </label>
          <label className="field-label">Contraseña
            <input type="password" autoComplete="current-password" required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder="Tu contraseña" />
          </label>
          <button className="button button-primary button-wide" disabled={loading}>{loading ? 'Ingresando…' : 'Ingresar'} <ArrowRight size={17} /></button>
          <p className="auth-switch">¿Aún no tienes cuenta? <Link to="/registro">Regístrate</Link></p>
        </form>
      </section>
    </main>
  );
}
