import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Eye,
  ListOrdered,
  Loader2,
  X,
} from 'lucide-react';
import {
  cancelAppointment,
  getAdminAppointments,
  getAdminDoctors,
  getAdminPatients,
  getPriorityQueue,
  updateAppointmentPriority,
} from '../../services/adminService';

function formatDate(value) {
  if (!value) return '—';
  return String(value).slice(0, 10);
}

function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [priorityQueue, setPriorityQueue] = useState([]);
  const [nextRequest, setNextRequest] = useState(null);
  const [showQueueView, setShowQueueView] = useState(false);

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
  const [busyId, setBusyId] = useState(null);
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

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (doctorId) params.doctorId = doctorId;
      if (patientId) params.patientId = patientId;
      if (status) params.status = status;
      if (date) params.date = date;

      const [list, queueRes] = await Promise.all([
        getAdminAppointments(params),
        getPriorityQueue(),
      ]);
      setAppointments(list);
      setPriorityQueue(queueRes?.data || []);
      setNextRequest(queueRes?.nextRequest || null);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load appointments.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, doctorId, patientId, status, date]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePriorityChange = async (apptId, newPriority) => {
    setBusyId(apptId);
    setError('');
    setSuccess('');
    try {
      await updateAppointmentPriority(apptId, newPriority);
      setSuccess(`Administrative priority updated to ${newPriority}.`);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update priority.'
      );
    } finally {
      setBusyId(null);
    }
  };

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
      await loadData();
    } catch (err) {
      setCancelError(
        err.response?.data?.message || 'Unable to cancel appointment.'
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const displayedList = showQueueView ? priorityQueue : appointments;

  return (
    <section className="panel-card" aria-label="Manage appointments">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">Manage Appointments</h1>
          <p className="panel-subtitle">
            Filter appointments, assign administrative priority, and review the
            Pending Priority Queue (High &gt; Medium &gt; Low, FIFO)
          </p>
        </div>
        <button
          type="button"
          className={`btn ${showQueueView ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setShowQueueView((prev) => !prev)}
        >
          <ListOrdered size={16} aria-hidden="true" />
          {showQueueView
            ? 'Show All Appointments'
            : `Priority Waiting List (${priorityQueue.length})`}
        </button>
      </div>

      {nextRequest && (
        <div className="priority-queue-banner" role="status">
          <div>
            <strong>Next Pending Request in Priority Queue:</strong>{' '}
            {nextRequest.patientName} &rarr; {nextRequest.doctorName} (
            {nextRequest.appointmentDate} · {nextRequest.startTime})
          </div>
          <span
            className={`priority-badge priority-badge--${nextRequest.priority.toLowerCase()}`}
          >
            {nextRequest.priority} Priority
          </span>
        </div>
      )}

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

      {!showQueueView && (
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
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Rejected">Rejected</option>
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
      )}

      {isLoading ? (
        <div className="dashboard-loading" role="status">
          <Loader2 size={20} className="spin-icon" aria-hidden="true" />
          <span>Loading appointments...</span>
        </div>
      ) : displayedList.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <CalendarDays size={24} />
          </span>
          <h3>
            {showQueueView
              ? 'Priority Waiting List is Empty'
              : 'No Appointments Found'}
          </h3>
          <p>
            {showQueueView
              ? 'There are currently no Pending appointment requests in the queue.'
              : 'No appointments match your current filters.'}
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
              {displayedList.map((appt) => {
                const apptId = appt.id || appt.appointmentId;
                const statusKey = (appt.status || 'Pending').toLowerCase();
                const canAssignPriority =
                  statusKey === 'pending' || statusKey === 'accepted';
                const canCancel =
                  statusKey !== 'cancelled' && statusKey !== 'completed';

                return (
                  <tr key={apptId}>
                    <td>{appt.patientName}</td>
                    <td>{appt.doctorName}</td>
                    <td>{appt.department}</td>
                    <td>
                      {formatDate(appt.appointmentDate)} &middot;{' '}
                      {appt.startTime} – {appt.endTime}
                    </td>
                    <td>
                      {canAssignPriority ? (
                        <select
                          aria-label={`Priority for ${appt.patientName}`}
                          className="priority-select"
                          value={appt.priority || 'Medium'}
                          disabled={busyId === apptId}
                          onChange={(event) =>
                            handlePriorityChange(apptId, event.target.value)
                          }
                        >
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      ) : (
                        <span
                          className={`priority-badge priority-badge--${(
                            appt.priority || 'Medium'
                          ).toLowerCase()}`}
                        >
                          {appt.priority || 'Medium'}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge status-badge--${statusKey}`}>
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
                        {canCancel && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm btn-danger-outline"
                            onClick={() => {
                              setCancelTarget({ ...appt, id: apptId });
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
                );
              })}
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
                  <strong>Patient:</strong> {viewAppt.patientName} (
                  {viewAppt.patientEmail})
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Doctor:</strong> {viewAppt.doctorName} (
                  {viewAppt.doctorEmail})
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Department:</strong> {viewAppt.department}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Date &amp; Time:</strong>{' '}
                  {formatDate(viewAppt.appointmentDate)} · {viewAppt.startTime}{' '}
                  – {viewAppt.endTime}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Priority:</strong> {viewAppt.priority}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Status:</strong> {viewAppt.status}
                </p>
                {viewAppt.reasonForVisit && (
                  <p className="doctor-modal-detail-row">
                    <strong>Reason for Visit:</strong> {viewAppt.reasonForVisit}
                  </p>
                )}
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
