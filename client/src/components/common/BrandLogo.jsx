import { Link } from 'react-router-dom';

function BrandLogo({ inverse = false, showTagline = true, onClick }) {
  return (
    <Link
      to="/"
      className={`brand-logo${inverse ? ' brand-logo--inverse' : ''}`}
      aria-label="SmartCare Home"
      onClick={onClick}
    >
      <span className="brand-logo-mark" aria-hidden="true">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 4.5v15M4.5 12h15"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" opacity="0.25" />
        </svg>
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
