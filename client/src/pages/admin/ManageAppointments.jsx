import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Eye,
  Loader2,
  X,
} from 'lucide-react';
import {
  cancelAppointment,
  getAdminAppointments,
  getAdminDoctors,
  getAdminPatients,
} from '../../services/adminService';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [patientId, setPatientId] = useState('');
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewAppt, setViewAppt] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    Promise.all([getAdminDoctors(), getAdminPatients()])
      .then(([docList, patList]) => {
        setDoctors(docList);
        setPatients(patList);
      })
      .catch(() => {});
  }, []);

  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (doctorId) params.doctorId = doctorId;
      if (patientId) params.patientId = patientId;
      if (status) params.status = status;
      if (date) params.date = date;

      const list = await getAdminAppointments(params);
      setAppointments(list);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load appointments.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, doctorId, patientId, status, date]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleConfirmCancel = async (event) => {
    event.preventDefault();
    if (!cancelTarget) return;

    if (!cancelReason.trim() || cancelReason.trim().length < 5) {
      setCancelError('Please enter a cancellation reason (minimum 5 characters).');
      return;
    }

    setIsCancelling(true);
    setCancelError('');
    setError('');
    setSuccess('');

    try {
      await cancelAppointment(cancelTarget.id, cancelReason.trim());
      setSuccess('Appointment cancelled successfully.');
      setCancelTarget(null);
      setCancelReason('');
      await loadAppointments();
    } catch (err) {
      setCancelError(
        err.response?.data?.message || 'Unable to cancel appointment.'
      );
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <section className="panel-card" aria-label="Manage appointments">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">Manage Appointments</h1>
          <p className="panel-subtitle">
            Search, filter, inspect details, or cancel appointments with a
            recorded reason
          </p>
        </div>
      </div>

      {error && (
        <div className="dashboard-alert dashboard-alert--error" role="alert">
          <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="dashboard-alert dashboard-alert--success" role="status">
          <CheckCircle2 size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      <div className="admin-filter-bar">
        <div className="admin-filter-field admin-filter-field--search">
          <label htmlFor="admin-appt-search" className="admin-filter-label">
            Search
          </label>
          <input
            id="admin-appt-search"
            type="search"
            className="form-control"
            placeholder="Patient, doctor, or department..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="admin-filter-field">
          <label htmlFor="admin-appt-doctor" className="admin-filter-label">
            Doctor
          </label>
          <select
            id="admin-appt-doctor"
            className="form-control"
            value={doctorId}
            onChange={(event) => setDoctorId(event.target.value)}
          >
            <option value="">All Doctors</option>
            {doctors.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-filter-field">
          <label htmlFor="admin-appt-patient" className="admin-filter-label">
            Patient
          </label>
          <select
            id="admin-appt-patient"
            className="form-control"
            value={patientId}
            onChange={(event) => setPatientId(event.target.value)}
          >
            <option value="">All Patients</option>
            {patients.map((pat) => (
              <option key={pat.id} value={pat.id}>
                {pat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-filter-field">
          <label htmlFor="admin-appt-status" className="admin-filter-label">
            Status
          </label>
          <select
            id="admin-appt-status"
            className="form-control"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="admin-filter-field">
          <label htmlFor="admin-appt-date" className="admin-filter-label">
            Date
          </label>
          <input
            id="admin-appt-date"
            type="date"
            className="form-control"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="dashboard-loading" role="status">
          <Loader2 size={20} className="spin-icon" aria-hidden="true" />
          <span>Loading appointments...</span>
        </div>
      ) : appointments.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <CalendarDays size={24} />
          </span>
          <h3>No Appointments Found</h3>
          <p>
            No appointments match your filters yet. Once appointment scheduling
            is added, records will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date &amp; Time</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt.id}>
                  <td>{appt.patientName}</td>
                  <td>{appt.doctorName}</td>
                  <td>{appt.department}</td>
                  <td>
                    {formatDate(appt.date)} &middot; {appt.timeSlot}
                  </td>
                  <td>
                    <span className={`priority-badge priority-badge--${appt.priority}`}>
                      {appt.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-badge--${appt.status}`}>
                      {appt.status}
                    </span>
                  </td>
                  <td>
                    <div className="admin-table-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setViewAppt(appt)}
                      >
                        <Eye size={14} aria-hidden="true" />
                        View
                      </button>
                      {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm btn-danger-outline"
                          onClick={() => {
                            setCancelTarget(appt);
                            setCancelReason('');
                            setCancelError('');
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewAppt && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-appt-detail-title"
          onClick={() => setViewAppt(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Close appointment details"
              onClick={() => setViewAppt(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="doctor-modal-body">
              <h2 id="admin-appt-detail-title">Appointment Details</h2>
              <div className="doctor-modal-details">
                <p className="doctor-modal-detail-row">
                  <strong>Patient:</strong> {viewAppt.patientName} ({viewAppt.patientEmail})
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Doctor:</strong> {viewAppt.doctorName} ({viewAppt.doctorEmail})
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Department:</strong> {viewAppt.department}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Date &amp; Time:</strong> {formatDate(viewAppt.date)} ·{' '}
                  {viewAppt.timeSlot}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Priority:</strong> {viewAppt.priority}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Status:</strong> {viewAppt.status}
                </p>
                {viewAppt.cancellationReason && (
                  <p className="doctor-modal-detail-row">
                    <strong>Cancellation Reason:</strong>{' '}
                    {viewAppt.cancellationReason}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setViewAppt(null)}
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
          aria-labelledby="admin-cancel-title"
          onClick={() => setCancelTarget(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-modal-body">
              <h2 id="admin-cancel-title">Cancel Appointment</h2>
              <p>
                Provide a reason for cancelling{' '}
                <strong>{cancelTarget.patientName}</strong>&apos;s appointment
                with <strong>{cancelTarget.doctorName}</strong>.
              </p>

              {cancelError && (
                <div className="dashboard-alert dashboard-alert--error" role="alert">
                  <AlertCircle size={16} className="dashboard-alert-icon" aria-hidden="true" />
                  <span>{cancelError}</span>
                </div>
              )}

              <form onSubmit={handleConfirmCancel} className="profile-form" noValidate>
                <div className="form-group">
                  <label htmlFor="cancel-reason-input" className="form-label">
                    Cancellation Reason
                  </label>
                  <textarea
                    id="cancel-reason-input"
                    className="form-control cancel-reason-textarea"
                    placeholder="Enter reason for cancellation..."
                    value={cancelReason}
                    onChange={(event) => {
                      setCancelReason(event.target.value);
                      if (cancelError) setCancelError('');
                    }}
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

export default ManageAppointments;
