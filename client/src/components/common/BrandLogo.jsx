import { Link } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';

function BrandLogo({ inverse = false, showTagline = true, onClick }) {
  return (
    <Link
      to="/"
      className={`brand-logo${inverse ? ' brand-logo--inverse' : ''}`}
      aria-label="SmartCare Home"
      onClick={onClick}
    >
      <span className="brand-logo-mark" aria-hidden="true">
        <HeartPulse size={22} strokeWidth={2.2} />
      </span>
      <span className="brand-logo-text">
        <span className="brand-logo-name">
          Smart<span>Care</span>
        </span>
        {showTagline && (
          <span className="brand-logo-tagline">Hospital Management</span>
        )}
      </span>
    </Link>
  );
}

export default BrandLogo;
