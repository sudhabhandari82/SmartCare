import { Link } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import '../../styles/footer.css';

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/departments', label: 'Departments' },
  { to: '/contact', label: 'Contact' },
];

const DEPARTMENTS = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'General Medicine',
];

const SOCIAL_LINKS = [
  { name: 'Facebook', href: 'https://facebook.com', Icon: Facebook },
  { name: 'Twitter', href: 'https://twitter.com', Icon: Twitter },
  { name: 'Instagram', href: 'https://instagram.com', Icon: Instagram },
  { name: 'LinkedIn', href: 'https://linkedin.com', Icon: Linkedin },
];

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container container-wide">
        <div className="footer-grid">
          {/* Section 1: SmartCare Branding */}
          <div>
            <BrandLogo inverse />
            <p className="footer-brand-desc">
              SmartCare connects patients, doctors, and hospital administrators
              through a streamlined, accessible, and patient-first digital
              healthcare platform.
            </p>
          </div>

          {/* Section 2: Quick Links */}
          <div>
            <h2 className="footer-heading">Quick Links</h2>
            <ul className="footer-links">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Section 3: Hospital Departments */}
          <div>
            <h2 className="footer-heading">Departments</h2>
            <ul className="footer-links">
              {DEPARTMENTS.map((department) => (
                <li key={department}>
                  <Link
                    to={`/departments?dept=${encodeURIComponent(department)}`}
                    className="footer-link"
                  >
                    {department}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Section 4: Contact Information & Social Media */}
          <div>
            <h2 className="footer-heading">Contact Info</h2>
            <ul className="footer-contact-list">
              <li className="footer-contact-item">
                <Phone size={17} className="footer-contact-icon" aria-hidden="true" />
                <a href="tel:+97714500123">+977 1-450-0123</a>
              </li>
              <li className="footer-contact-item">
                <Mail size={17} className="footer-contact-icon" aria-hidden="true" />
                <a href="mailto:care@smartcarehospital.com">
                  care@smartcarehospital.com
                </a>
              </li>
              <li className="footer-contact-item">
                <MapPin size={17} className="footer-contact-icon" aria-hidden="true" />
                <span>420 Healthcare Avenue, Medical District, Kathmandu 44600</span>
              </li>
            </ul>
            <div className="footer-socials" aria-label="Social media links">
              {SOCIAL_LINKS.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`SmartCare on ${name}`}
                  className="footer-social-link"
                >
                  <Icon size={17} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Links */}
        <div className="footer-bottom">
          <p>
            &copy; {currentYear} SmartCare Hospital Management System. All rights
            reserved.
          </p>
          <div className="footer-bottom-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-and-conditions">Terms and Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
