import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  Info,
  Loader2,
  X,
} from 'lucide-react';
import {
  getDoctorAppointments,
  updateDoctorAppointmentStatus,
} from '../../services/doctorService';

const VALID_TRANSITIONS = {
  pending: ['accepted', 'rejected'],
  accepted: ['completed'],
  rejected: [],
  completed: [],
  cancelled: [],
};

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('info');
  const [busyId, setBusyId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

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

  const handleStatusChange = async (appointment, nextStatus) => {
    const currentStatus = (appointment.status || 'pending').toLowerCase();
    const allowed = VALID_TRANSITIONS[currentStatus] || [];

    if (!allowed.includes(nextStatus)) {
      setNoticeTone('error');
      setNotice(
        `Invalid status transition from "${currentStatus}" to "${nextStatus}".`
      );
      return;
    }

    const id = appointment.id || appointment._id;
    setBusyId(id);
    setError('');
    setNotice('');

    try {
      const result = await updateDoctorAppointmentStatus(id, nextStatus);
      if (!result.available) {
        setNoticeTone('info');
        setNotice(result.message);
      } else {
        setAppointments((prev) =>
          prev.map((item) =>
            (item.id || item._id) === id
              ? { ...item, status: nextStatus }
              : item
          )
        );
        setNoticeTone('success');
        setNotice(`Appointment marked as ${nextStatus}.`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to update appointment status. Please try again.'
      );
    } finally {
      setBusyId(null);
      setRejectTarget(null);
    }
  };

  return (
    <section className="panel-card" aria-label="Assigned appointments">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">My Appointments</h1>
          <p className="panel-subtitle">
            Only valid transitions are allowed: Pending → Accepted/Rejected,
            Accepted → Completed
          </p>
        </div>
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
          ) : noticeTone === 'error' ? (
            <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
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
          <h3>Appointment Management API Not Connected Yet</h3>
          <p>
            The frontend services (`GET /api/doctors/appointments` and `PATCH
            /api/doctors/appointments/:id/status`) are ready. Once implemented on
            the backend, your assigned requests will appear here with Accept,
            Reject (with confirmation), and Mark Completed actions.
          </p>
        </div>
      ) : appointments.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <CalendarDays size={24} />
          </span>
          <h3>No Appointments Assigned</h3>
          <p>
            Appointment requests assigned to your profile will appear here.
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
              {appointments.map((appointment) => {
                const id = appointment.id || appointment._id;
                const statusKey = (appointment.status || 'pending').toLowerCase();
                const priorityKey = appointment.priority?.toLowerCase();
                const isBusy = busyId === id;

                return (
                  <tr key={id}>
                    <td>{appointment.patientName || 'Patient'}</td>
                    <td>
                      {appointment.date || '—'}
                      {appointment.time ? ` · ${appointment.time}` : ''}
                    </td>
                    <td>
                      {appointment.patientPhone || appointment.patientEmail || '—'}
                    </td>
                    <td>
                      {priorityKey ? (
                        <span
                          className={`priority-badge priority-badge--${priorityKey}`}
                        >
                          {appointment.priority}
                        </span>
                      ) : (
                        '—'
                      )}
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
                        {statusKey === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(appointment, 'accepted')
                              }
                            >
                              <Check size={14} aria-hidden="true" />
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm btn-danger-outline"
                              disabled={isBusy}
                              onClick={() => setRejectTarget(appointment)}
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
                            onClick={() =>
                              handleStatusChange(appointment, 'completed')
                            }
                          >
                            <CheckCircle2 size={14} aria-hidden="true" />
                            Mark Completed
                          </button>
                        )}
                        {statusKey !== 'pending' && statusKey !== 'accepted' && (
                          <span className="record-item-meta">No actions</span>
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
              <h2 id="reject-modal-title">Confirm Appointment Rejection</h2>
              <p>
                Are you sure you want to reject the appointment request from{' '}
                <strong>{rejectTarget.patientName || 'this patient'}</strong>
                {rejectTarget.date ? ` scheduled for ${rejectTarget.date}` : ''}?
              </p>
              <div className="confirm-modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setRejectTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={busyId === (rejectTarget.id || rejectTarget._id)}
                  onClick={() => handleStatusChange(rejectTarget, 'rejected')}
                >
                  Confirm Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default DoctorAppointments;
