import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BriefcaseMedical,
  CalendarClock,
  CalendarPlus,
  Languages,
  Search,
  Star,
  UserRoundSearch,
  Wallet,
  X,
} from 'lucide-react';
import { DEPARTMENT_FILTERS, DOCTORS } from '../../data/doctors';
import { useAuth } from '../../context/AuthContext';
import DoctorCard from '../../components/common/DoctorCard';
import '../../styles/sections.css';
import '../../styles/public-pages.css';

function normalizeDepartment(value) {
  if (!value) return 'All';
  const match = DEPARTMENT_FILTERS.find(
    (dept) => dept.toLowerCase() === value.trim().toLowerCase()
  );
  return match || 'All';
}

function Doctors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const appointmentPath = isAuthenticated ? '/patient/dashboard' : '/login';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState(() =>
    normalizeDepartment(searchParams.get('dept'))
  );
  const [activeDoctor, setActiveDoctor] = useState(null);

  // Sync department filter if URL query parameter changes
  useEffect(() => {
    setSelectedDepartment(normalizeDepartment(searchParams.get('dept')));
  }, [searchParams]);

  // Open profile modal automatically if arriving with ?doctor=<id>
  useEffect(() => {
    const doctorId = searchParams.get('doctor');
    if (doctorId) {
      const found = DOCTORS.find((doc) => doc.id === doctorId);
      setActiveDoctor(found || null);
    }
  }, [searchParams]);

  // Close profile modal on Escape and lock body scroll
  useEffect(() => {
    if (!activeDoctor) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleCloseModal();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeDoctor]);

  const handleDepartmentChange = (dept) => {
    setSelectedDepartment(dept);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('doctor');
    if (dept === 'All') {
      nextParams.delete('dept');
    } else {
      nextParams.set('dept', dept);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleCloseModal = () => {
    setActiveDoctor(null);
    if (searchParams.has('doctor')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('doctor');
      setSearchParams(nextParams, { replace: true });
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    handleDepartmentChange('All');
  };

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return DOCTORS.filter((doctor) => {
      const matchesDept =
        selectedDepartment === 'All' ||
        doctor.specialization === selectedDepartment;

      const matchesQuery =
        !query ||
        doctor.name.toLowerCase().includes(query) ||
        doctor.specialization.toLowerCase().includes(query) ||
        doctor.qualification.toLowerCase().includes(query);

      return matchesDept && matchesQuery;
    });
  }, [searchQuery, selectedDepartment]);

  return (
    <>
      <section className="page-hero" aria-labelledby="doctors-page-heading">
        <div className="container container-wide">
          <div className="page-hero-inner page-hero-inner--center">
            <span className="section-eyebrow">Specialist Directory</span>
            <h1 id="doctors-page-heading" className="page-hero-title">
              Our Doctors
            </h1>
            <p className="page-hero-description">
              Search by doctor name or filter by department to explore sample
              specialist profiles.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-label="Doctor directory">
        <div className="container container-wide">
          <div className="doctors-toolbar">
            <div className="doctors-search-row">
              <div className="search-input-wrap">
                <Search
                  size={17}
                  className="search-input-icon"
                  aria-hidden="true"
                />
                <label htmlFor="doctor-search" className="sr-only">
                  Search doctors by name
                </label>
                <input
                  id="doctor-search"
                  type="search"
                  className="search-input"
                  placeholder="Search by doctor name or specialty..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                )}
              </div>

              <p className="doctors-results-count" aria-live="polite">
                Showing <strong>{filteredDoctors.length}</strong> of{' '}
                <strong>{DOCTORS.length}</strong> sample doctors
              </p>
            </div>

            <div
              className="filter-chips"
              role="group"
              aria-label="Filter doctors by department"
            >
              {DEPARTMENT_FILTERS.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  className={`filter-chip${
                    selectedDepartment === dept ? ' filter-chip--active' : ''
                  }`}
                  aria-pressed={selectedDepartment === dept}
                  onClick={() => handleDepartmentChange(dept)}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          {filteredDoctors.length > 0 ? (
            <div className="doctor-directory-grid">
              {filteredDoctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  onViewProfile={setActiveDoctor}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state-card">
              <span className="empty-state-icon" aria-hidden="true">
                <UserRoundSearch size={26} />
              </span>
              <h2>No doctors match your search</h2>
              <p>
                Try adjusting your search term or selecting a different
                department filter to browse available sample profiles.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
            </div>
          )}

          <p className="home-data-note">
            Doctor profiles displayed on this page are fictional frontend sample
            records for demonstration only.
          </p>
        </div>
      </section>

      {activeDoctor && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doctor-modal-title"
          onClick={handleCloseModal}
        >
          <div
            className="modal-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Close profile dialog"
              onClick={handleCloseModal}
            >
              <X size={18} aria-hidden="true" />
            </button>

            <div className="doctor-modal-grid">
              <div className="doctor-modal-media">
                {activeDoctor.image ? (
                  <img src={activeDoctor.image} alt={activeDoctor.alt} />
                ) : (
                  <div
                    className={`doctor-avatar-placeholder${
                      activeDoctor.avatarTone === 'blue'
                        ? ' doctor-avatar-placeholder--blue'
                        : ''
                    }`}
                  >
                    <span className="doctor-avatar-initials" aria-hidden="true">
                      {activeDoctor.name
                        .replace(/^Dr\.\s*/i, '')
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0].toUpperCase())
                        .join('')}
                    </span>
                    <span className="doctor-avatar-caption">
                      {activeDoctor.specialization}
                    </span>
                  </div>
                )}
              </div>

              <div className="doctor-modal-body">
                <span className="doctor-specialty">
                  {activeDoctor.specialization}
                </span>
                <h2 id="doctor-modal-title">{activeDoctor.name}</h2>
                <p className="doctor-modal-qual">
                  {activeDoctor.qualification}
                </p>
                <p className="doctor-modal-bio">{activeDoctor.bio}</p>

                <div className="doctor-modal-details">
                  <div className="doctor-modal-detail-row">
                    <BriefcaseMedical
                      size={16}
                      className="doctor-modal-detail-icon"
                      aria-hidden="true"
                    />
                    <span>{activeDoctor.experience}</span>
                  </div>
                  <div className="doctor-modal-detail-row">
                    <Star
                      size={16}
                      className="doctor-modal-detail-icon"
                      aria-hidden="true"
                    />
                    <span>Patient Rating: {activeDoctor.rating} / 5.0</span>
                  </div>
                  <div className="doctor-modal-detail-row">
                    <CalendarClock
                      size={16}
                      className="doctor-modal-detail-icon"
                      aria-hidden="true"
                    />
                    <span>{activeDoctor.availability}</span>
                  </div>
                  <div className="doctor-modal-detail-row">
                    <Languages
                      size={16}
                      className="doctor-modal-detail-icon"
                      aria-hidden="true"
                    />
                    <span>{activeDoctor.languages.join(', ')}</span>
                  </div>
                  <div className="doctor-modal-detail-row">
                    <Wallet
                      size={16}
                      className="doctor-modal-detail-icon"
                      aria-hidden="true"
                    />
                    <span>{activeDoctor.consultationFee}</span>
                  </div>
                </div>

                <div className="doctor-modal-actions">
                  <Link
                    to={appointmentPath}
                    className="btn btn-primary"
                    onClick={handleCloseModal}
                  >
                    <CalendarPlus size={16} aria-hidden="true" />
                    Book Appointment
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleCloseModal}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Doctors;
