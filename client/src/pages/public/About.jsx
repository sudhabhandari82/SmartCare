import { Link } from 'react-router-dom';
import {
  Award,
  CalendarPlus,
  Compass,
  Globe,
  HeartHandshake,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StatisticsSection from '../../components/home/StatisticsSection';
import WhyChooseUs from '../../components/home/WhyChooseUs';
import aboutHospitalImg from '../../assets/about-hospital.jpg';
import '../../styles/sections.css';
import '../../styles/public-pages.css';

const HEALTHCARE_VALUES = [
  {
    id: 'compassion',
    title: 'Compassion',
    description:
      'Every interaction is grounded in empathy, respect, and attentive listening to patient needs.',
    Icon: HeartHandshake,
    tone: 'teal',
  },
  {
    id: 'excellence',
    title: 'Excellence',
    description:
      'We encourage consistent clinical quality, clear documentation, and thoughtful care coordination.',
    Icon: Award,
    tone: 'blue',
  },
  {
    id: 'trust',
    title: 'Trust',
    description:
      'Transparent communication, dependable scheduling, and responsible handling of health records.',
    Icon: ShieldCheck,
    tone: 'teal',
  },
  {
    id: 'accessibility',
    title: 'Accessibility',
    description:
      'Making specialist discovery and appointment planning simple across desktop and mobile devices.',
    Icon: Globe,
    tone: 'blue',
  },
];

function About() {
  const { isAuthenticated } = useAuth();
  const appointmentPath = isAuthenticated ? '/patient/dashboard' : '/login';

  return (
    <>
      <section className="page-hero" aria-labelledby="about-page-heading">
        <div className="container container-wide">
          <div className="page-hero-inner">
            <span className="section-eyebrow">Who We Are</span>
            <h1 id="about-page-heading" className="page-hero-title">
              About SmartCare
            </h1>
            <p className="page-hero-description">
              SmartCare is a modern hospital management platform designed to
              connect patients, doctors, and administrators through calm,
              dependable, and patient-centred healthcare workflows.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-subtle" aria-labelledby="intro-heading">
        <div className="container container-wide about-intro-grid">
          <div className="about-intro-copy">
            <span className="section-eyebrow">Our Story</span>
            <h2 id="intro-heading" className="section-title">
              Coordinated Care Built Around Patients
            </h2>
            <p>
              Visiting a hospital should feel clear and reassuring from the very
              first step. SmartCare brings department discovery, doctor
              profiles, appointment scheduling, and organized records together
              into a single, easy-to-use healthcare experience.
            </p>
            <p>
              By reducing administrative friction for both patients and medical
              teams, our platform helps everyone focus on what matters most:
              informed consultations and timely care.
            </p>
          </div>

          <div className="about-intro-media">
            <img
              src={aboutHospitalImg}
              alt="Two physicians collaborating inside a modern bright hospital corridor"
            />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="mission-vision-heading">
        <div className="container container-wide">
          <div className="section-header section-header-center">
            <span className="section-eyebrow">Purpose</span>
            <h2 id="mission-vision-heading" className="section-title">
              Our Mission &amp; Vision
            </h2>
            <p className="section-subtitle">
              Guiding principles that shape how SmartCare supports patients and
              clinical staff.
            </p>
          </div>

          <div className="mission-vision-grid">
            <article className="mission-card">
              <span
                className="mission-card-icon mission-card-icon--teal"
                aria-hidden="true"
              >
                <Target size={26} />
              </span>
              <h3>Our Mission</h3>
              <p>
                To simplify hospital access and care coordination with clean
                digital tools that help patients connect with the right
                specialists quickly and help doctors manage consultations
                efficiently.
              </p>
            </article>

            <article className="mission-card">
              <span
                className="mission-card-icon mission-card-icon--blue"
                aria-hidden="true"
              >
                <Compass size={26} />
              </span>
              <h3>Our Vision</h3>
              <p>
                To foster a connected healthcare ecosystem where quality medical
                services, transparent scheduling, and organized patient records
                are accessible to every community.
              </p>
            </article>
          </div>
        </div>
      </section>

      <StatisticsSection />

      <section className="section section-subtle" aria-labelledby="values-heading">
        <div className="container container-wide">
          <div className="section-header section-header-center">
            <span className="section-eyebrow">Our Principles</span>
            <h2 id="values-heading" className="section-title">
              Core Healthcare Values
            </h2>
            <p className="section-subtitle">
              Four commitments reflected across our platform design and patient
              experience.
            </p>
          </div>

          <div className="values-grid">
            {HEALTHCARE_VALUES.map(({ id, title, description, Icon, tone }) => (
              <article key={id} className="value-card">
                <span
                  className={`value-card-icon department-icon--${tone}`}
                  aria-hidden="true"
                >
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <WhyChooseUs />

      <section className="cta-section" aria-labelledby="about-cta-heading">
        <div className="container container-wide">
          <div className="about-cta-band">
            <div className="about-cta-copy">
              <h2 id="about-cta-heading">Ready to Schedule Your Visit?</h2>
              <p>
                Browse our specialists and take the next step toward organized,
                patient-first healthcare.
              </p>
            </div>
            <Link to={appointmentPath} className="btn btn-lg cta-button">
              <CalendarPlus size={18} aria-hidden="true" />
              Book an Appointment
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default About;
