import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Waves } from 'lucide-react';
import api from '../api/client';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ nombres: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (values.password !== values.confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/registro', {
        nombres: values.nombres,
        email: values.email,
        password: values.password
      });
      navigate('/login', { replace: true, state: { notice: 'Cuenta creada. Ya puedes iniciar sesión.' } });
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
        <div className="auth-aside-copy"><p className="eyebrow eyebrow-light">TU COMUNIDAD CUENTA</p><h1>Un reporte a tiempo<br />puede ayudar.</h1><p>Regístrate como vecino y comparte las necesidades de tu sector.</p></div>
        <span className="auth-aside-foot">Amazonas · Itaya · Nanay</span>
      </section>
      <section className="auth-form-side">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Volver a alertas</Link>
        <form className="auth-form" onSubmit={submit}>
          <p className="eyebrow">CREA TU CUENTA</p>
          <h2>Registro vecinal</h2>
          <p className="auth-subtitle">Las cuentas nuevas se crean con el rol de vecino.</p>
          {error && <div className="notice-error" role="alert">{error}</div>}
          <label className="field-label">Nombre completo
            <input required minLength="2" maxLength="120" value={values.nombres} onChange={(event) => setValues({ ...values, nombres: event.target.value })} placeholder="Tu nombre" />
          </label>
          <label className="field-label">Correo electrónico
            <input type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="nombre@correo.com" />
          </label>
          <label className="field-label">Contraseña
            <input type="password" autoComplete="new-password" minLength="8" maxLength="72" required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder="Mínimo 8 caracteres" />
          </label>
          <label className="field-label">Confirmar contraseña
            <input type="password" autoComplete="new-password" minLength="8" required value={values.confirm} onChange={(event) => setValues({ ...values, confirm: event.target.value })} placeholder="Repite tu contraseña" />
          </label>
          <button className="button button-primary button-wide" disabled={loading}>{loading ? 'Creando cuenta…' : 'Crear cuenta'} <ArrowRight size={17} /></button>
          <p className="auth-switch">¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link></p>
        </form>
      </section>
    </main>
  );
}
