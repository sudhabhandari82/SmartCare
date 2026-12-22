import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HOME_DEPARTMENTS } from '../../data/homeData';

function DepartmentsSection() {
  return (
    <section className="section" aria-labelledby="departments-heading">
      <div className="container container-wide">
        <div className="section-header section-header-center">
          <span className="section-eyebrow">Specialties</span>
          <h2 id="departments-heading" className="section-title">
            Our Medical Departments
          </h2>
          <p className="section-subtitle">
            Explore dedicated clinical departments equipped to provide focused,
            coordinated consultations tailored to your health needs.
          </p>
        </div>

        <div className="departments-grid">
          {HOME_DEPARTMENTS.map(({ id, name, description, Icon, tone }) => (
            <article key={id} className="department-card">
              <span
                className={`department-icon department-icon--${tone}`}
                aria-hidden="true"
              >
                <Icon size={24} />
              </span>
              <h3 className="department-title">{name}</h3>
              <p className="department-desc">{description}</p>
              <Link
                to={`/departments?dept=${encodeURIComponent(name)}`}
                className="department-link"
              >
                Explore Department
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>

        <div className="home-section-footer">
          <Link to="/departments" className="btn btn-outline btn-lg">
            View All Departments
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default DepartmentsSection;
