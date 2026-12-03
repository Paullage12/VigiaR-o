import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ShieldAlert, Waves } from 'lucide-react';
import api from '../api/client';
import useResource from '../hooks/useResource';
import { AlertBadge, Feedback } from '../components/UI';

const riverNames = ['Amazonas', 'Itaya', 'Nanay'];
const riverClass = { Amazonas: 'river-amazonas', Itaya: 'river-itaya', Nanay: 'river-nanay' };

function difference(level, elevation) {
  const value = Number(level) - Number(elevation);
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)} m`;
}

export default function PublicAlertsPage() {
  const { data: alerts, loading, error, reload } = useResource('/alertas?activa=true');

  return (
    <div className="public-page">
      <header className="public-nav">
        <Link className="public-brand" to="/"><span className="brand-mark"><Waves size={21} /></span><strong>VigíaRío</strong></Link>
        <div className="public-nav-links">
          <a href="#alertas">Alertas activas</a>
          <Link className="button button-outline button-small" to="/login">Iniciar sesión <ArrowRight size={15} /></Link>
        </div>
      </header>

      <section className="public-hero">
        <div className="hero-copy">
          <p className="eyebrow eyebrow-light"><span className="live-dot" /> MONITOREO COMUNITARIO · LORETO</p>
          <h1>Prepararnos juntos<br /><span>hace la diferencia.</span></h1>
          <p>Información de alertas y reportes para cuidar a las familias de Belén, Punchana, San Juan e Iquitos durante la creciente.</p>
          <div className="hero-actions">
            <Link to="/registro" className="button button-warm">Reportar una incidencia <ArrowRight size={17} /></Link>
            <a href="#alertas" className="hero-text-link">Ver alertas activas <ArrowDownRight size={16} /></a>
          </div>
        </div>
        <div className="hero-river-art" aria-hidden="true">
          <div className="hero-sun" />
          <div className="hero-hill hill-one" />
          <div className="hero-hill hill-two" />
          <div className="hero-water water-one" />
          <div className="hero-water water-two" />
          <span className="hero-art-label">Amazonas · Itaya · Nanay</span>
        </div>
        <div className="hero-river-strip">
          {riverNames.map((river) => <span key={river}><i className={riverClass[river]} /> Río {river}</span>)}
        </div>
      </section>

      <main id="alertas" className="public-main">
        <div className="public-section-heading">
          <div>
            <p className="eyebrow">INFORMACIÓN PARA TODOS</p>
            <h2>Alertas activas</h2>
            <p>Riesgos vigentes por sector. Esta vista no muestra datos personales.</p>
          </div>
          <div className="public-updated"><span className="live-dot" /> Actualizado en tiempo real</div>
        </div>

        <Feedback
          loading={loading}
          error={error}
          empty={alerts?.length === 0 && <><ShieldAlert size={25} /><span>No hay alertas activas en este momento.</span></>}
          onRetry={reload}
        >
          <div className="alert-grid">
            {alerts?.map((alert) => (
              <article className="public-alert-card" key={alert.id}>
                <div className="alert-card-top">
                  <AlertBadge level={alert.nivel} />
                  <span className={`river-pill ${riverClass[alert.rio]}`}>{alert.rio}</span>
                </div>
                <h3>{alert.sector}</h3>
                <p className="alert-district">{alert.distrito}</p>
                <div className="alert-measure">
                  <div><span>Nivel registrado</span><strong>{Number(alert.nivel_m).toFixed(2)} m</strong></div>
                  <div><span>Diferencia con cota</span><strong>{difference(alert.nivel_m, alert.cota_m)}</strong></div>
                </div>
                <p className="alert-date">Lectura {new Date(alert.lectura_fecha_hora).toLocaleString('es-PE')}</p>
              </article>
            ))}
          </div>
        </Feedback>

        <section className="public-help">
          <div className="help-mark"><ShieldAlert size={23} /></div>
          <div><h3>¿Tu calle o vivienda está afectada?</h3><p>Registra un reporte para que la brigada pueda priorizar la atención.</p></div>
          <Link to="/registro" className="button button-primary">Crear reporte <ArrowRight size={16} /></Link>
        </section>
      </main>
      <footer className="public-footer"><span>VigíaRío</span><span>Información para la respuesta comunitaria · Iquitos, Loreto</span></footer>
    </div>
  );
}
