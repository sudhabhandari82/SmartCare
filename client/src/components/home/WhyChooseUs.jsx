import { WHY_CHOOSE_FEATURES } from '../../data/homeData';

function WhyChooseUs() {
  return (
    <section className="section" aria-labelledby="why-choose-heading">
      <div className="container container-wide">
        <div className="section-header section-header-center">
          <span className="section-eyebrow">Why SmartCare</span>
          <h2 id="why-choose-heading" className="section-title">
            Why Patients Choose SmartCare
          </h2>
          <p className="section-subtitle">
            Built to deliver clarity, convenience, and dependable support for
            every stage of your healthcare journey.
          </p>
        </div>

        <div className="features-grid">
          {WHY_CHOOSE_FEATURES.map(({ id, title, description, Icon, tone }) => (
            <article key={id} className="feature-card">
              <span
                className={`feature-icon${
                  tone === 'teal' ? ' feature-icon--teal' : ''
                }`}
                aria-hidden="true"
              >
                <Icon size={23} />
              </span>
              <h3 className="feature-title">{title}</h3>
              <p className="feature-desc">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
