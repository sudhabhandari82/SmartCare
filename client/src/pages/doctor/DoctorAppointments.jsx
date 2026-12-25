import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  Eye,
  Info,
  Loader2,
  X,
} from 'lucide-react';
import {
  acceptDoctorAppointment,
  completeDoctorAppointment,
  getDoctorAppointments,
  rejectDoctorAppointment,
} from '../../services/doctorService';

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('info');
  const [busyId, setBusyId] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await getDoctorAppointments();
      setApiAvailable(result.available);
      setAppointments(result.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to retrieve assigned appointments.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const status = (item.status || 'Pending').toLowerCase();
      if (activeTab === 'pending') return status === 'pending';
      if (activeTab === 'upcoming') return status === 'accepted';
      return true;
    });
  }, [appointments, activeTab]);

  const handleAccept = async (appointment) => {
    setBusyId(appointment.id);
    setError('');
    setNotice('');
    try {
      await acceptDoctorAppointment(appointment.id);
      setNoticeTone('success');
      setNotice(`Accepted appointment for ${appointment.patientName}.`);
      await loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept appointment.');
    } finally {
      setBusyId(null);
    }
  };

  const handleComplete = async (appointment) => {
    setBusyId(appointment.id);
    setError('');
    setNotice('');
    try {
      await completeDoctorAppointment(appointment.id);
      setNoticeTone('success');
      setNotice(`Marked ${appointment.patientName}'s appointment as completed.`);
      await loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete appointment.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmReject = async (event) => {
    event.preventDefault();
    if (!rejectTarget) return;
    if (!rejectReason.trim() || rejectReason.trim().length < 3) {
      setRejectError('Please provide a reason for rejecting this request.');
      return;
    }

    setBusyId(rejectTarget.id);
    setRejectError('');
    setError('');
    setNotice('');

    try {
      await rejectDoctorAppointment(rejectTarget.id, rejectReason.trim());
      setNoticeTone('success');
      setNotice(`Rejected appointment request from ${rejectTarget.patientName}.`);
      setRejectTarget(null);
      setRejectReason('');
      await loadAppointments();
    } catch (err) {
      setRejectError(
        err.response?.data?.message || 'Failed to reject appointment.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="panel-card" aria-label="Assigned appointments">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">My Appointments</h1>
          <p className="panel-subtitle">
            Manage requests assigned to you: Pending &rarr; Accepted/Rejected,
            Accepted &rarr; Completed
          </p>
        </div>
      </div>

      <div className="dashboard-tabs" role="tablist" aria-label="Doctor appointment tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pending'}
          className={`dashboard-tab${
            activeTab === 'pending' ? ' dashboard-tab--active' : ''
          }`}
          onClick={() => setActiveTab('pending')}
        >
          Pending Requests
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'upcoming'}
          className={`dashboard-tab${
            activeTab === 'upcoming' ? ' dashboard-tab--active' : ''
          }`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming (Accepted)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          className={`dashboard-tab${
            activeTab === 'all' ? ' dashboard-tab--active' : ''
          }`}
          onClick={() => setActiveTab('all')}
        >
          All Appointments
        </button>
      </div>

      {error && (
        <div className="dashboard-alert dashboard-alert--error" role="alert">
          <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          className={`dashboard-alert dashboard-alert--${noticeTone}`}
          role="status"
        >
          {noticeTone === 'success' ? (
            <CheckCircle2 size={18} className="dashboard-alert-icon" aria-hidden="true" />
          ) : (
            <Info size={18} className="dashboard-alert-icon" aria-hidden="true" />
          )}
          <span>{notice}</span>
        </div>
      )}

      {isLoading ? (
        <div className="dashboard-loading" role="status">
          <Loader2 size={20} className="spin-icon" aria-hidden="true" />
          <span>Loading assigned appointments...</span>
        </div>
      ) : !apiAvailable ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Info size={24} />
          </span>
          <h3>Appointment Endpoint Unavailable</h3>
          <p>Unable to reach `/api/appointments/doctor`.</p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <CalendarDays size={24} />
          </span>
          <h3>No Appointments in This View</h3>
          <p>
            {activeTab === 'pending'
              ? 'You have no pending appointment requests right now.'
              : activeTab === 'upcoming'
                ? 'You have no accepted upcoming appointments.'
                : 'No appointments have been assigned to you yet.'}
          </p>
        </div>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date &amp; Time</th>
                <th>Contact</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appointment) => {
                const id = appointment.id;
                const statusKey = (appointment.status || 'Pending').toLowerCase();
                const priorityKey = (appointment.priority || 'Medium').toLowerCase();
                const isBusy = busyId === id;

                return (
                  <tr key={id}>
                    <td>{appointment.patientName || 'Patient'}</td>
                    <td>
                      {appointment.appointmentDate || '—'}
                      {appointment.startTime
                        ? ` · ${appointment.startTime} – ${appointment.endTime}`
                        : ''}
                    </td>
                    <td>
                      {appointment.patientPhone || appointment.patientEmail || '—'}
                    </td>
                    <td>
                      <span
                        className={`priority-badge priority-badge--${priorityKey}`}
                      >
                        {appointment.priority || 'Medium'}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge status-badge--${statusKey}`}
                      >
                        {appointment.status || 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div className="record-item-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setViewTarget(appointment)}
                        >
                          <Eye size={14} aria-hidden="true" />
                          Details
                        </button>
                        {statusKey === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={isBusy}
                              onClick={() => handleAccept(appointment)}
                            >
                              <Check size={14} aria-hidden="true" />
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm btn-danger-outline"
                              disabled={isBusy}
                              onClick={() => {
                                setRejectTarget(appointment);
                                setRejectReason('');
                                setRejectError('');
                              }}
                            >
                              <X size={14} aria-hidden="true" />
                              Reject
                            </button>
                          </>
                        )}
                        {statusKey === 'accepted' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isBusy}
                            onClick={() => handleComplete(appointment)}
                          >
                            <CheckCircle2 size={14} aria-hidden="true" />
                            Mark Completed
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

      {viewTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-appt-detail-title"
          onClick={() => setViewTarget(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Close appointment details"
              onClick={() => setViewTarget(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="doctor-modal-body">
              <h2 id="doc-appt-detail-title">Appointment Details</h2>
              <div className="doctor-modal-details">
                <p className="doctor-modal-detail-row">
                  <strong>Patient:</strong> {viewTarget.patientName}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Contact:</strong>{' '}
                  {viewTarget.patientPhone || viewTarget.patientEmail || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Date &amp; Time:</strong> {viewTarget.appointmentDate}{' '}
                  · {viewTarget.startTime} – {viewTarget.endTime}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Priority:</strong> {viewTarget.priority}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Status:</strong> {viewTarget.status}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Reason for Visit:</strong>{' '}
                  {viewTarget.reasonForVisit || '—'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setViewTarget(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-modal-title"
          onClick={() => setRejectTarget(null)}
        >
          <div
            className="modal-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="confirm-modal-body">
              <h2 id="reject-modal-title">Reject Appointment Request</h2>
              <p>
                Provide a reason for rejecting{' '}
                <strong>{rejectTarget.patientName}</strong>&apos;s request on{' '}
                <strong>{rejectTarget.appointmentDate}</strong>.
              </p>

              {rejectError && (
                <div className="dashboard-alert dashboard-alert--error" role="alert">
                  <AlertCircle size={16} className="dashboard-alert-icon" aria-hidden="true" />
                  <span>{rejectError}</span>
                </div>
              )}

              <form onSubmit={handleConfirmReject} className="profile-form" noValidate>
                <div className="form-group">
                  <label htmlFor="doc-reject-reason" className="form-label">
                    Rejection Reason
                  </label>
                  <textarea
                    id="doc-reject-reason"
                    className="form-control cancel-reason-textarea"
                    placeholder="Enter reason for rejection..."
                    value={rejectReason}
                    onChange={(event) => {
                      setRejectReason(event.target.value);
                      if (rejectError) setRejectError('');
                    }}
                  />
                </div>
                <div className="confirm-modal-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setRejectTarget(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger"
                    disabled={busyId === rejectTarget.id}
                  >
                    {busyId === rejectTarget.id ? 'Rejecting...' : 'Confirm Reject'}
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

export default DoctorAppointments;
