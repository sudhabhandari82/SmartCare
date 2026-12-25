import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  bookAppointment,
  getActiveDepartments,
  getDoctorAvailableSlots,
  getDoctorRecommendations,
} from '../../services/patientService';
import { DOCTOR_SPECIALIZATIONS } from '../../utils/authValidation';

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function BookAppointment() {
  const [searchParams] = useSearchParams();
  const initialDept = searchParams.get('dept') || '';
  const initialDoctorId = searchParams.get('doctor') || '';

  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState(initialDept);
  const [searchQuery, setSearchQuery] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(getTodayDateString);

  const [doctors, setDoctors] = useState([]);
  const [isDoctorsLoading, setIsDoctorsLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [slotsData, setSlotsData] = useState({
    availableSlots: [],
    earliestSlot: null,
  });
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [reasonForVisit, setReasonForVisit] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    getActiveDepartments()
      .then((list) => setDepartments(list))
      .catch(() => {});
  }, []);

  const loadRecommendations = useCallback(async () => {
    setIsDoctorsLoading(true);
    setError('');
    try {
      const list = await getDoctorRecommendations({
        specialization: selectedDepartment,
        date: appointmentDate,
        search: searchQuery,
      });
      setDoctors(list);

      if (initialDoctorId && !selectedDoctor) {
        const preselected = list.find((doc) => doc.id === initialDoctorId);
        if (preselected) setSelectedDoctor(preselected);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load doctor recommendations.'
      );
    } finally {
      setIsDoctorsLoading(false);
    }
  }, [selectedDepartment, appointmentDate, searchQuery, initialDoctorId, selectedDoctor]);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const loadSlots = useCallback(async (doctorId, dateStr) => {
    if (!doctorId || !dateStr) return;
    setIsSlotsLoading(true);
    setSelectedSlot(null);
    setError('');
    try {
      const data = await getDoctorAvailableSlots(doctorId, dateStr);
      setSlotsData(data);
      if (data.earliestSlot) {
        setSelectedSlot(data.earliestSlot);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load available slots.'
      );
      setSlotsData({ availableSlots: [], earliestSlot: null });
    } finally {
      setIsSlotsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDoctor) {
      loadSlots(selectedDoctor.id, appointmentDate);
    }
  }, [selectedDoctor, appointmentDate, loadSlots]);

  const handleConfirmBooking = async (event) => {
    event.preventDefault();
    if (!selectedDoctor || !selectedSlot) {
      setError('Please select a doctor and an available time slot.');
      return;
    }
    if (!reasonForVisit.trim() || reasonForVisit.trim().length < 3) {
      setError('Please enter a reason for your visit (minimum 3 characters).');
      return;
    }

    setIsBooking(true);
    setError('');

    try {
      const matchedDept = departments.find(
        (d) =>
          d.name.toLowerCase() ===
          (selectedDepartment || selectedDoctor.specialization).toLowerCase()
      );

      const response = await bookAppointment({
        doctorId: selectedDoctor.id,
        departmentId: matchedDept?.id || undefined,
        department: selectedDepartment || selectedDoctor.specialization,
        appointmentDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        reasonForVisit: reasonForVisit.trim(),
      });

      setConfirmedBooking(response.data);
      setReasonForVisit('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to book this appointment slot. Please refresh available slots.'
      );
      if (selectedDoctor) {
        loadSlots(selectedDoctor.id, appointmentDate);
      }
    } finally {
      setIsBooking(false);
    }
  };

  const departmentOptions =
    departments.length > 0
      ? departments.map((d) => d.name)
      : DOCTOR_SPECIALIZATIONS;

  if (confirmedBooking) {
    return (
      <section className="panel-card" aria-label="Booking confirmation">
        <div className="form-success-banner" role="status">
          <span className="form-success-icon" aria-hidden="true">
            <CheckCircle2 size={28} />
          </span>
          <h2>Appointment Request Submitted</h2>
          <p>
            Your appointment request has been created with{' '}
            <strong>Pending</strong> status. You will see updates in My
            Appointments once the doctor reviews it.
          </p>

          <div className="booking-summary-list">
            <div className="booking-summary-row">
              <span>Doctor</span>
              <strong>{confirmedBooking.doctorName}</strong>
            </div>
            <div className="booking-summary-row">
              <span>Department</span>
              <strong>{confirmedBooking.department}</strong>
            </div>
            <div className="booking-summary-row">
              <span>Date</span>
              <strong>{confirmedBooking.appointmentDate}</strong>
            </div>
            <div className="booking-summary-row">
              <span>Time</span>
              <strong>
                {confirmedBooking.startTime} – {confirmedBooking.endTime}
              </strong>
            </div>
            <div className="booking-summary-row">
              <span>Status</span>
              <strong>{confirmedBooking.status}</strong>
            </div>
          </div>

          <div className="auth-result-actions">
            <Link to="/patient/appointments" className="btn btn-primary">
              View My Appointments
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setConfirmedBooking(null);
                setSelectedDoctor(null);
                setSelectedSlot(null);
              }}
            >
              Book Another Appointment
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="booking-layout">
      <div>
        {/* Step 1 & 2: Department, Date & Weighted Doctor Recommendations */}
        <section className="booking-step-card" aria-labelledby="step-doctor-heading">
          <div className="booking-step-header">
            <span className="booking-step-num" aria-hidden="true">
              1
            </span>
            <div>
              <h1 id="step-doctor-heading" className="panel-title">
                Select Department &amp; Doctor
              </h1>
              <p className="panel-subtitle">
                Doctors are ranked using SmartCare&apos;s Weighted Scoring
                assistance (50% specialization, 30% availability, 20% rating)
              </p>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="book-department" className="form-label">
                Department / Specialization
              </label>
              <select
                id="book-department"
                className="form-control"
                value={selectedDepartment}
                onChange={(event) => {
                  setSelectedDepartment(event.target.value);
                  setSelectedDoctor(null);
                }}
              >
                <option value="">All Departments</option>
                {departmentOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="book-date" className="form-label">
                Preferred Date
              </label>
              <input
                id="book-date"
                type="date"
                min={getTodayDateString()}
                className="form-control"
                value={appointmentDate}
                onChange={(event) => setAppointmentDate(event.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="book-doc-search" className="form-label">
              Search Doctor by Name
            </label>
            <div className="search-input-wrap">
              <Search size={17} className="search-input-icon" aria-hidden="true" />
              <input
                id="book-doc-search"
                type="search"
                className="search-input"
                placeholder="Search doctors..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>
          </div>

          {isDoctorsLoading ? (
            <div className="dashboard-loading" role="status">
              <Loader2 size={20} className="spin-icon" aria-hidden="true" />
              <span>Ranking recommended doctors...</span>
            </div>
          ) : doctors.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No Approved Doctors Found</h3>
              <p>Try clearing the search query or choosing another department.</p>
            </div>
          ) : (
            <div className="recommendation-list">
              {doctors.map((doctor) => {
                const isSelected = selectedDoctor?.id === doctor.id;
                return (
                  <button
                    key={doctor.id}
                    type="button"
                    className={`recommendation-card${
                      isSelected ? ' recommendation-card--selected' : ''
                    }`}
                    onClick={() => setSelectedDoctor(doctor)}
                  >
                    <div>
                      <strong>{doctor.name}</strong>
                      <div className="recommendation-meta-row">
                        <span>{doctor.specialization}</span>
                        <span>&middot; {doctor.experience} yrs exp</span>
                        <span>
                          &middot;{' '}
                          <Star
                            size={12}
                            className="doctor-rating-star"
                            aria-hidden="true"
                          />{' '}
                          {doctor.rating}
                        </span>
                        <span>
                          &middot;{' '}
                          {doctor.hasAvailability
                            ? `${doctor.availableSlotsCount} slots open`
                            : 'No open slots on date'}
                        </span>
                      </div>
                    </div>

                    <span className="score-pill">
                      <Sparkles size={13} aria-hidden="true" />
                      Score: {doctor.recommendationScore}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Step 2 & 3: Greedy Slot Picker & Confirm Booking */}
      <div>
        <section className="booking-step-card" aria-labelledby="step-slot-heading">
          <div className="booking-step-header">
            <span className="booking-step-num" aria-hidden="true">
              2
            </span>
            <div>
              <h2 id="step-slot-heading" className="panel-title">
                Choose Available Slot &amp; Confirm
              </h2>
              <p className="panel-subtitle">
                Greedy Scheduler highlights the earliest chronological open slot
              </p>
            </div>
          </div>

          {error && (
            <div className="dashboard-alert dashboard-alert--error" role="alert">
              <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {!selectedDoctor ? (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <CalendarClock size={24} />
              </span>
              <h3>Select a Doctor First</h3>
              <p>
                Choose a doctor from the recommendation list to view available
                time slots for {appointmentDate}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleConfirmBooking} className="profile-form" noValidate>
              <div className="booking-summary-list">
                <div className="booking-summary-row">
                  <span>Selected Doctor</span>
                  <strong>{selectedDoctor.name}</strong>
                </div>
                <div className="booking-summary-row">
                  <span>Specialization</span>
                  <strong>{selectedDoctor.specialization}</strong>
                </div>
                <div className="booking-summary-row">
                  <span>Date</span>
                  <strong>{appointmentDate}</strong>
                </div>
              </div>

              <div className="form-group">
                <span className="form-label">Available Time Slots</span>
                {isSlotsLoading ? (
                  <div className="dashboard-loading" role="status">
                    <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                    <span>Checking doctor availability...</span>
                  </div>
                ) : slotsData.availableSlots?.length === 0 ? (
                  <div className="dashboard-empty">
                    <span className="dashboard-empty-icon" aria-hidden="true">
                      <Clock size={22} />
                    </span>
                    <h3>No Slots Available</h3>
                    <p>
                      This doctor has no open slots on {appointmentDate}. Try
                      selecting another date or doctor.
                    </p>
                  </div>
                ) : (
                  <div className="slot-grid" role="group" aria-label="Available time slots">
                    {slotsData.availableSlots.map((slot) => {
                      const isSlotSelected =
                        selectedSlot?.startTime === slot.startTime;
                      const isEarliest =
                        slotsData.earliestSlot?.startTime === slot.startTime;

                      return (
                        <button
                          key={slot.startTime}
                          type="button"
                          className={`slot-chip${
                            isSlotSelected ? ' slot-chip--selected' : ''
                          }`}
                          aria-pressed={isSlotSelected}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          <span>
                            {slot.startTime} – {slot.endTime}
                          </span>
                          {isEarliest && (
                            <span className="slot-earliest-tag">Earliest</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="book-reason" className="form-label">
                  Reason for Visit
                </label>
                <textarea
                  id="book-reason"
                  className="form-control cancel-reason-textarea"
                  placeholder="Briefly describe your reason for the appointment..."
                  value={reasonForVisit}
                  onChange={(event) => setReasonForVisit(event.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isBooking || !selectedSlot}
              >
                {isBooking ? (
                  <>
                    <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                    Confirming Booking...
                  </>
                ) : (
                  <>
                    <CalendarCheck2 size={18} aria-hidden="true" />
                    Confirm Appointment Request
                  </>
                )}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default BookAppointment;
