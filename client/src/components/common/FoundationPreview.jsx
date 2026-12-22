import { Link } from 'react-router-dom';
import { CheckCircle2, Layout, Palette, Type, ArrowRight } from 'lucide-react';

const PHASE_ONE_DELIVERABLES = [
  'Pure CSS design system in styles/variables.css and styles/global.css',
  'Reusable Header component in components/common/Header.jsx',
  'Responsive mobile menu with active states and sticky shadow',
  'Reusable 4-column Footer in components/common/Footer.jsx',
  'PublicLayout wrapper combining Header, main content, and Footer',
  'Lucide React icons with zero inline styling across components',
];

function FoundationPreview() {
  return (
    <>
      <section className="foundation-hero">
        <div className="container">
          <div className="foundation-hero-inner">
            <span className="section-eyebrow">
              <CheckCircle2 size={14} aria-hidden="true" />
              Phase 1 Complete – UI Foundation
            </span>
            <h1>SmartCare Design System &amp; Layout Shell</h1>
            <p className="section-subtitle foundation-subtitle">
              Global CSS variables, typography, reusable Header, Footer, and
              PublicLayout are ready using pure CSS. Public website pages will
              be implemented starting in Phase 2.
            </p>
            <div className="foundation-hero-actions">
              <Link to="/departments" className="btn btn-primary btn-lg">
                Preview Route Shell
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/login" className="btn btn-outline btn-lg">
                Auth Route Preview
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            <article className="card">
              <div className="token-card-title">
                <span className="token-card-icon" aria-hidden="true">
                  <Palette size={18} />
                </span>
                <h3>Colour Palette</h3>
              </div>
              <p className="section-subtitle">
                Professional Teal &amp; Healthcare Blue on clean white and light
                grey surfaces.
              </p>
              <div className="swatch-row">
                <span className="swatch swatch--primary" aria-hidden="true" />
                <div className="swatch-meta">
                  <strong>Primary Teal</strong>
                  <span>#0D9488 (--color-primary)</span>
                </div>
              </div>
              <div className="swatch-row">
                <span className="swatch swatch--secondary" aria-hidden="true" />
                <div className="swatch-meta">
                  <strong>Healthcare Blue</strong>
                  <span>#0284C7 (--color-secondary)</span>
                </div>
              </div>
              <div className="swatch-row">
                <span className="swatch swatch--background" aria-hidden="true" />
                <div className="swatch-meta">
                  <strong>Background</strong>
                  <span>#F8FAFC (--color-background)</span>
                </div>
              </div>
            </article>

            <article className="card">
              <div className="token-card-title">
                <span className="token-card-icon token-card-icon--blue" aria-hidden="true">
                  <Type size={18} />
                </span>
                <h3>Typography &amp; Badges</h3>
              </div>
              <p className="section-subtitle">
                Inter sans-serif scale with reusable status badges and rounded
                button variants.
              </p>
              <div className="foundation-pill-group">
                <span className="badge badge-teal">Teal Tag</span>
                <span className="badge badge-blue">Blue Tag</span>
                <span className="badge badge-success">Success</span>
                <span className="badge badge-warning">Warning</span>
                <span className="badge badge-danger">Error</span>
              </div>
              <div className="foundation-button-group">
                <Link to="/register" className="btn btn-primary btn-sm">
                  Primary
                </Link>
                <Link to="/doctors" className="btn btn-secondary btn-sm">
                  Secondary
                </Link>
                <Link to="/about" className="btn btn-outline btn-sm">
                  Outline
                </Link>
              </div>
            </article>

            <article className="card">
              <div className="token-card-title">
                <span className="token-card-icon" aria-hidden="true">
                  <Layout size={18} />
                </span>
                <h3>Phase 1 Deliverables</h3>
              </div>
              <ul className="foundation-checklist">
                {PHASE_ONE_DELIVERABLES.map((item) => (
                  <li key={item} className="foundation-checklist-item">
                    <CheckCircle2
                      size={16}
                      aria-hidden="true"
                      className="foundation-check-icon"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

export default FoundationPreview;
