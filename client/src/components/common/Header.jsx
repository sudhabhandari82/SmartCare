import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronRight,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  UserPlus,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';
import '../../styles/header.css';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us' },
  { to: '/departments', label: 'Departments' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/contact', label: 'Contact' },
];

function Header() {
  const { isAuthenticated, role, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const dashboardPath = getDashboardPathForRole(role);

  const closeMenu = () => setIsMobileMenuOpen(false);
  const handleLogout = () => {
    logout();
    closeMenu();
  };

  // Close mobile drawer when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Add elevated shadow on scroll
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu with Escape key and lock background scrolling when drawer is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <header
        className={`site-header${isScrolled ? ' site-header--scrolled' : ''}`}
      >
        <div className="container container-wide header-inner">
          <BrandLogo onClick={closeMenu} />

          <nav className="desktop-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link${isActive ? ' nav-link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath} className="btn btn-primary">
                  <LayoutDashboard size={16} aria-hidden="true" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleLogout}
                >
                  <LogOut size={16} aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  <LogIn size={16} aria-hidden="true" />
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  <UserPlus size={16} aria-hidden="true" />
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            {isMobileMenuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <div
        className={`mobile-nav-backdrop${
          isMobileMenuOpen ? ' mobile-nav-backdrop--open' : ''
        }`}
        aria-hidden="true"
        onClick={closeMenu}
      />

      <nav
        id="mobile-navigation"
        className={`mobile-nav-drawer${
          isMobileMenuOpen ? ' mobile-nav-drawer--open' : ''
        }`}
        aria-label="Mobile navigation"
        aria-hidden={!isMobileMenuOpen}
      >
        <ul className="mobile-nav-list">
          {NAV_LINKS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-nav-link${isActive ? ' mobile-nav-link--active' : ''}`
                }
              >
                <span>{item.label}</span>
                <ChevronRight size={16} aria-hidden="true" />
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mobile-nav-actions">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPath}
                className="btn btn-primary"
                onClick={closeMenu}
              >
                <LayoutDashboard size={16} aria-hidden="true" />
                Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline" onClick={closeMenu}>
                <LogIn size={16} aria-hidden="true" />
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                onClick={closeMenu}
              >
                <UserPlus size={16} aria-hidden="true" />
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}

export default Header;
