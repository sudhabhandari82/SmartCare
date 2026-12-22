import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';

function PhasePlaceholder({ title, phase, description }) {
  return (
    <section className="placeholder-page">
      <div className="container">
        <div className="card placeholder-card">
          <div className="placeholder-icon" aria-hidden="true">
            <Layers size={26} />
          </div>
          <span className="section-eyebrow">{phase}</span>
          <h1>{title}</h1>
          <p>{description}</p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Foundation Home
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PhasePlaceholder;
