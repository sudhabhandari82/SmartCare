import { Link } from 'react-router-dom';
import { CheckCircle2, Layout, Palette, Type, ArrowRight } from 'lucide-react';

const PHASE_ONE_DELIVERABLES = [
  'Structured Vite + React project hierarchy under client/src',
  'Teal & Blue design system variables (variables.css)',
  'Pure CSS reset, typography, grid, card & button utilities (global.css)',
  'Responsive sticky Header with accessible mobile navigation menu',
  'Professional Footer with links, 8 departments, contact info & socials',
  'JWT-ready AuthContext & Axios API service skeleton',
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
            <p className="section-subtitle" style={{ marginTop: '1rem' }}>
              Core styling, teal and blue colour variables, Inter typography,
              responsive Header, and Footer are configured using pure CSS. Ready
              to proceed with Phase 2 public website pages.
            </p>
            <div className="foundation-hero-actions">
              <Link to="/departments" className="btn btn-primary btn-lg">
                Explore Route Shell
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
                Healthcare-focused Teal &amp; Blue primary tokens on crisp white
                and light grey surfaces.
              </p>
              <div className="swatch-row">
                <span
                  className="swatch"
                  style={{ backgroundColor: 'var(--color-primary-600)' }}
                />
                <div className="swatch-meta">
                  <strong>Primary Teal</strong>
                  <span>#0D9488 (--color-primary-600)</span>
                </div>
              </div>
              <div className="swatch-row">
                <span
                  className="swatch"
                  style={{ backgroundColor: 'var(--color-secondary-600)' }}
                />
                <div className="swatch-meta">
                  <strong>Secondary Blue</strong>
                  <span>#0284C7 (--color-secondary-600)</span>
                </div>
              </div>
              <div className="swatch-row">
                <span
                  className="swatch"
                  style={{ backgroundColor: 'var(--color-bg-page)' }}
                />
                <div className="swatch-meta">
                  <strong>Page Surface</strong>
                  <span>#F8FAFC (--color-bg-page)</span>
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
                Inter sans-serif scale with clean hierarchy and status badges
                prepared for appointments.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.25rem' }}>
                <span className="badge badge-teal">Teal Tag</span>
                <span className="badge badge-blue">Blue Tag</span>
                <span className="badge badge-success">Completed</span>
                <span className="badge badge-warning">Pending</span>
                <span className="badge badge-danger">High Priority</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem', marginTop: '1.25rem' }}>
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
              <ul
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.625rem',
                  marginTop: '0.75rem',
                  fontSize: 'var(--text-sm)',
                }}
              >
                {PHASE_ONE_DELIVERABLES.map((item) => (
                  <li
                    key={item}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}
                  >
                    <CheckCircle2
                      size={16}
                      aria-hidden="true"
                      style={{
                        color: 'var(--color-primary-600)',
                        flexShrink: 0,
                        marginTop: '3px',
                      }}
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
