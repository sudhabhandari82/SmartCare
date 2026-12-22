import { HOSPITAL_STATS } from '../../data/homeData';

function StatisticsSection() {
  return (
    <section className="stats-section" aria-label="Hospital statistics">
      <div className="container container-wide">
        <div className="stats-grid">
          {HOSPITAL_STATS.map(({ id, value, label, Icon, tone }) => (
            <article key={id} className="stat-tile">
              <span
                className={`stat-tile-icon stat-tile-icon--${tone}`}
                aria-hidden="true"
              >
                <Icon size={24} />
              </span>
              <div>
                <p className="stat-tile-value">{value}</p>
                <p className="stat-tile-label">{label}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="home-data-note">
          Figures shown above are demonstration data for the SmartCare platform
          interface.
        </p>
      </div>
    </section>
  );
}

export default StatisticsSection;
