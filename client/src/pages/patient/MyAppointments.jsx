import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CalendarDays, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import {
  cancelMyAppointment,
  getPatientAppointments,
} from '../../services/patientService';

const STATUS_BADGE_CLASS = {
  pending: 'status-badge--pending',
  accepted: 'status-badge--accepted',
  rejected: 'status-badge--rejected',
  completed: 'status-badge--completed',
  cancelled: 'status-badge--cancelled',
};

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await getPatientAppointments();
      setApiAvailable(result.available);
      setAppointments(result.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to retrieve your appointments.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleConfirmCancel = async (event) => {
    event.preventDefault();
    if (!cancelTarget) return;
    setIsCancelling(true);
    setError('');
    setActionMessage('');
    try {
      await cancelMyAppointment(cancelTarget.id, cancelReason.trim());
      setActionMessage('Appointment cancelled successfully.');
      setCancelTarget(null);
      setCancelReason('');
      await loadAppointments();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to cancel appointment.'
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const status = (item.status || 'pending').toLowerCase();
      if (activeTab === 'upcoming') {
        return status === 'pending' || status === 'accepted';
      }
      return (
        status === 'completed' ||
        status === 'rejected' ||
        status === 'cancelled'
      );
    });
  }, [appointments, activeTab]);

  return (
    <section className="panel-card" aria-label="Patient appointments">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">My Appointments</h1>
          <p className="panel-subtitle">
            Review appointment statuses: Pending, Accepted, Rejected, Completed,
            and Cancelled
          </p>
        </div>
        <Link to="/patient/book-appointment" className="btn btn-primary btn-sm">
          Book Appointment
        </Link>
      </div>

      <div className="dashboard-tabs" role="tablist" aria-label="Appointment filter">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'upcoming'}
          className={`dashboard-tab${
            activeTab === 'upcoming' ? ' dashboard-tab--active' : ''
          }`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming Appointments
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'previous'}
          className={`dashboard-tab${
            activeTab === 'previous' ? ' dashboard-tab--active' : ''
          }`}
          onClick={() => setActiveTab('previous')}
        >
          Previous Appointments
        </button>
      </div>

      {error && (
        <div className="dashboard-alert dashboard-alert--error" role="alert">
          <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {actionMessage && (
        <div className="dashboard-alert dashboard-alert--success" role="status">
          <CheckCircle2 size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{actionMessage}</span>
        </div>
      )}

      {isLoading ? (
        <div className="dashboard-loading" role="status">
          <Loader2 size={20} className="spin-icon" aria-hidden="true" />
          <span>Loading appointments...</span>
        </div>
      ) : !apiAvailable ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Info size={24} />
          </span>
          <h3>Appointment API Not Connected Yet</h3>
          <p>
            The frontend service (`GET /api/patients/appointments`) is ready.
            Once backend appointment scheduling is implemented, your{' '}
            {activeTab} appointments will appear here.
          </p>
          <Link to="/patient/doctors" className="btn btn-outline btn-sm">
            Browse Find Doctors
          </Link>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <CalendarDays size={24} />
          </span>
          <h3>No {activeTab === 'upcoming' ? 'Upcoming' : 'Previous'} Appointments</h3>
          <p>
            {activeTab === 'upcoming'
              ? 'You have no pending or accepted appointments right now.'
              : 'Completed, rejected, or cancelled visits will appear in this list.'}
          </p>
        </div>
      ) : (
        <div className="record-list">
          {filteredAppointments.map((appointment) => {
            const statusKey = (appointment.status || 'pending').toLowerCase();
            const canCancel = statusKey === 'pending' || statusKey === 'accepted';
            return (
              <article
                key={appointment.id || appointment._id}
                className="record-item"
              >
                <div className="record-item-main">
                  <p className="record-item-title">
                    {appointment.doctorName || 'Doctor'}
                  </p>
                  <p className="record-item-meta">
                    {appointment.specialization || appointment.department || 'Department'} &middot;{' '}
                    {appointment.appointmentDate || appointment.date || 'Date TBA'}{' '}
                    {appointment.startTime ? `· ${appointment.startTime} – ${appointment.endTime}` : ''}
                  </p>
                </div>

                <div className="record-item-actions">
                  <span
                    className={`status-badge ${
                      STATUS_BADGE_CLASS[statusKey] || 'status-badge--pending'
                    }`}
                  >
                    {appointment.status || 'Pending'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setSelectedAppointment(appointment)}
                  >
                    View Details
                  </button>
                  {canCancel && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm btn-danger-outline"
                      onClick={() => {
                        setCancelTarget(appointment);
                        setCancelReason('');
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedAppointment && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="appt-modal-title"
          onClick={() => setSelectedAppointment(null)}
        >
          <div className="modal-dialog" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Close appointment details"
              onClick={() => setSelectedAppointment(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="doctor-modal-body">
              <h2 id="appt-modal-title">Appointment Details</h2>
              <div className="doctor-modal-details">
                <p className="doctor-modal-detail-row">
                  <strong>Doctor:</strong> {selectedAppointment.doctorName || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Specialization:</strong>{' '}
                  {selectedAppointment.specialization || selectedAppointment.department || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Date &amp; Time:</strong>{' '}
                  {selectedAppointment.appointmentDate || selectedAppointment.date || '—'}{' '}
                  {selectedAppointment.startTime
                    ? `${selectedAppointment.startTime} – ${selectedAppointment.endTime}`
                    : ''}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Status:</strong> {selectedAppointment.status || 'Pending'}
                </p>
                {selectedAppointment.reasonForVisit && (
                  <p className="doctor-modal-detail-row">
                    <strong>Reason:</strong> {selectedAppointment.reasonForVisit}
                  </p>
                )}
                {selectedAppointment.rejectionReason && (
                  <p className="doctor-modal-detail-row">
                    <strong>Rejection Reason:</strong>{' '}
                    {selectedAppointment.rejectionReason}
                  </p>
                )}
                {selectedAppointment.cancellationReason && (
                  <p className="doctor-modal-detail-row">
                    <strong>Cancellation Reason:</strong>{' '}
                    {selectedAppointment.cancellationReason}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedAppointment(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pat-cancel-modal-title"
          onClick={() => setCancelTarget(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-modal-body">
              <h2 id="pat-cancel-modal-title">Cancel Appointment</h2>
              <p>
                Are you sure you want to cancel your appointment with{' '}
                <strong>{cancelTarget.doctorName}</strong> on{' '}
                <strong>{cancelTarget.appointmentDate}</strong>?
              </p>
              <form onSubmit={handleConfirmCancel} className="profile-form" noValidate>
                <div className="form-group">
                  <label htmlFor="pat-cancel-reason" className="form-label">
                    Reason (optional)
                  </label>
                  <input
                    id="pat-cancel-reason"
                    type="text"
                    className="form-control"
                    placeholder="Optional reason for cancelling..."
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                  />
                </div>
                <div className="confirm-modal-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setCancelTarget(null)}
                  >
                    Keep Appointment
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger"
                    disabled={isCancelling}
                  >
                    {isCancelling ? 'Cancelling...' : 'Confirm Cancel'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default MyAppointments;
