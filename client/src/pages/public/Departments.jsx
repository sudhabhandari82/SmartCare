import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HOME_DEPARTMENTS } from '../../data/homeData';
import '../../styles/sections.css';
import '../../styles/public-pages.css';

function Departments() {
  return (
    <>
      <section className="page-hero" aria-labelledby="departments-page-heading">
        <div className="container container-wide">
          <div className="page-hero-inner page-hero-inner--center">
            <span className="section-eyebrow">Clinical Specialties</span>
            <h1 id="departments-page-heading" className="page-hero-title">
              Medical Departments
            </h1>
            <p className="page-hero-description">
              Explore SmartCare&apos;s core medical departments and connect with
              sample specialist profiles tailored to your health needs.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-label="List of medical departments">
        <div className="container container-wide">
          <div className="departments-grid">
            {HOME_DEPARTMENTS.map(({ id, name, description, Icon, tone }) => (
              <article key={id} className="department-card">
                <span
                  className={`department-icon department-icon--${tone}`}
                  aria-hidden="true"
                >
                  <Icon size={24} />
                </span>
                <h2 className="department-title">{name}</h2>
                <p className="department-desc">{description}</p>
                <Link
                  to={`/doctors?dept=${encodeURIComponent(name)}`}
                  className="btn btn-outline btn-sm"
                >
                  View Doctors
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default Departments;
