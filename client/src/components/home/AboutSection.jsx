import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ABOUT_HIGHLIGHTS } from '../../data/homeData';
import aboutImage from '../../assets/about-hospital.jpg';

function AboutSection() {
  return (
    <section
      className="section section-subtle"
      aria-labelledby="about-heading"
    >
      <div className="container container-wide about-grid">
        <div className="about-image-frame">
          <img
            src={aboutImage}
            alt="Two doctors reviewing patient care notes together in a bright hospital corridor"
            className="about-image"
          />
        </div>

        <div className="about-content">
          <span className="section-eyebrow">About SmartCare</span>
          <h2 id="about-heading" className="section-title">
            Healthcare That Puts You First
          </h2>

          <p className="about-description">
            SmartCare is designed to make modern hospital care calmer, clearer,
            and more accessible. By uniting patients, doctors, and hospital
            administrators on one cohesive platform, every step of your care
            journey stays organized.
          </p>

          <p className="about-description-secondary">
            From discovering the right medical department to keeping track of
            appointments and consultation records, our focus remains on
            patient-centred healthcare that respects your time and comfort.
          </p>

          <ul className="about-highlights">
            {ABOUT_HIGHLIGHTS.map(({ id, title, description, Icon }) => (
              <li key={id} className="about-highlight-item">
                <span className="about-highlight-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <div>
                  <h3 className="about-highlight-title">{title}</h3>
                  <p className="about-highlight-desc">{description}</p>
                </div>
              </li>
            ))}
          </ul>

          <Link to="/about" className="btn btn-primary">
            Learn More About Us
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
