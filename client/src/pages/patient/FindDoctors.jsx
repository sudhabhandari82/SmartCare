import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BriefcaseMedical,
  Info,
  Loader2,
  Search,
  Star,
  UserRoundSearch,
  X,
} from 'lucide-react';
import { getApprovedDoctors } from '../../services/patientService';
import '../../styles/sections.css';
import '../../styles/public-pages.css';

const SPECIALIZATIONS = [
  'All',
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'General Medicine',
  'Dentistry',
  'Gynecology',
];

function getInitials(name = '') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function FindDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('All');
  const [activeDoctor, setActiveDoctor] = useState(null);
  const [bookingNotice, setBookingNotice] = useState('');

  const loadDoctors = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await getApprovedDoctors();
      setApiAvailable(result.available);
      setDoctors(result.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load approved doctors right now.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const spec = doc.specialization || doc.profile?.specialization || '';
      const name = doc.name || '';
      const matchesSpec =
        selectedSpecialization === 'All' || spec === selectedSpecialization;
      const matchesQuery =
        !query ||
        name.toLowerCase().includes(query) ||
        spec.toLowerCase().includes(query);
      return matchesSpec && matchesQuery;
    });
  }, [doctors, searchQuery, selectedSpecialization]);

  const handleBookClick = (doctor) => {
    setBookingNotice(
      `Appointment booking with ${doctor.name || 'this doctor'} will be enabled once the scheduling backend API is implemented.`
    );
  };

  return (
    <>
      <div className="doctors-toolbar">
        <div className="doctors-search-row">
          <div className="search-input-wrap">
            <Search size={17} className="search-input-icon" aria-hidden="true" />
            <label htmlFor="patient-doctor-search" className="sr-only">
              Search doctors by name
            </label>
            <input
              id="patient-doctor-search"
              type="search"
              className="search-input"
              placeholder="Search doctors by name or specialization..."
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
            {isLoading
              ? 'Loading...'
              : `${filteredDoctors.length} doctor${filteredDoctors.length === 1 ? '' : 's'} found`}
          </p>
        </div>

        <div className="filter-chips" role="group" aria-label="Filter by specialization">
          {SPECIALIZATIONS.map((spec) => (
            <button
              key={spec}
              type="button"
              className={`filter-chip${
                selectedSpecialization === spec ? ' filter-chip--active' : ''
              }`}
              aria-pressed={selectedSpecialization === spec}
              onClick={() => setSelectedSpecialization(spec)}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {bookingNotice && (
        <div className="dashboard-alert dashboard-alert--info" role="status">
          <Info size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{bookingNotice}</span>
        </div>
      )}

      {error && (
        <div className="dashboard-alert dashboard-alert--error" role="alert">
          <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{error}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={loadDoctors}>
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="panel-card">
          <div className="dashboard-loading" role="status">
            <Loader2 size={22} className="spin-icon" aria-hidden="true" />
            <span>Loading doctors directory...</span>
          </div>
        </div>
      ) : !apiAvailable ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Info size={24} />
          </span>
          <h3>Doctor Listing API Not Connected Yet</h3>
          <p>
            The frontend service (`GET /api/doctors`) is ready. Once the backend
            doctor listing endpoint is implemented, approved doctors will appear
            here with live search, filtering, and booking.
          </p>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <UserRoundSearch size={24} />
          </span>
          <h3>No Doctors Match Your Search</h3>
          <p>
            {doctors.length === 0
              ? 'There are currently no approved doctors listed in the database.'
              : 'Try adjusting your search query or choosing a different specialization.'}
          </p>
          {doctors.length > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedSpecialization('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="doctor-directory-grid">
          {filteredDoctors.map((doctor) => {
            const spec = doctor.specialization || doctor.profile?.specialization || 'General Medicine';
            const qual = doctor.qualification || doctor.profile?.qualification || 'Qualified Specialist';
            const exp = doctor.experience ?? doctor.profile?.experience;
            return (
              <article key={doctor.id || doctor._id} className="doctor-card">
                <div className="doctor-image-wrap">
                  {doctor.image ? (
                    <img src={doctor.image} alt={doctor.name} className="doctor-image" />
                  ) : (
                    <div className="doctor-avatar-placeholder">
                      <span className="doctor-avatar-initials" aria-hidden="true">
                        {getInitials(doctor.name)}
                      </span>
                      <span className="doctor-avatar-caption">{spec}</span>
                    </div>
                  )}
                  {doctor.rating && (
                    <span className="doctor-rating-badge">
                      <Star size={13} className="doctor-rating-star" aria-hidden="true" />
                      {doctor.rating}
                    </span>
                  )}
                </div>

                <div className="doctor-body">
                  <span className="doctor-specialty">{spec}</span>
                  <h2 className="doctor-name">{doctor.name}</h2>
                  <p className="doctor-qualification">{qual}</p>
                  <div className="doctor-meta">
                    <BriefcaseMedical size={15} className="doctor-meta-icon" aria-hidden="true" />
                    <span>
                      {exp !== undefined && exp !== null
                        ? `${exp} years experience`
                        : 'Experience not listed'}
                    </span>
                  </div>
                  <div className="doctor-card-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setActiveDoctor(doctor)}
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleBookClick(doctor)}
                    >
                      Book Appointment
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeDoctor && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="patient-doc-modal-title"
          onClick={() => setActiveDoctor(null)}
        >
          <div className="modal-dialog" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Close doctor profile"
              onClick={() => setActiveDoctor(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="doctor-modal-body">
              <span className="doctor-specialty">
                {activeDoctor.specialization || activeDoctor.profile?.specialization || 'Specialist'}
              </span>
              <h2 id="patient-doc-modal-title">{activeDoctor.name}</h2>
              <p className="doctor-modal-qual">
                {activeDoctor.qualification || activeDoctor.profile?.qualification || 'Qualified Specialist'}
              </p>
              <div className="doctor-modal-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    handleBookClick(activeDoctor);
                    setActiveDoctor(null);
                  }}
                >
                  Book Appointment
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setActiveDoctor(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default FindDoctors;
