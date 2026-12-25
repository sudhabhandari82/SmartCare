import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  Users,
  X,
} from 'lucide-react';
import {
  getAdminPatients,
  updatePatientStatus,
} from '../../services/adminService';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

function ManagePatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [viewPatient, setViewPatient] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const loadPatients = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = search.trim() ? { search: search.trim() } : {};
      const list = await getAdminPatients(params);
      setPatients(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load patients.');
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const handleToggleStatus = async (patient, isActive) => {
    setBusyId(patient.id);
    setError('');
    setSuccess('');
    try {
      await updatePatientStatus(patient.id, isActive);
      setSuccess(
        `${patient.name}'s account has been ${
          isActive ? 'activated' : 'deactivated'
        }.`
      );
      await loadPatients();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update patient status.'
      );
    } finally {
      setBusyId(null);
      setDeactivateTarget(null);
    }
  };

  return (
    <section className="panel-card" aria-label="Manage patients">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">Manage Patients</h1>
          <p className="panel-subtitle">
            Administrative view only. Passwords and private medical notes are
            never exposed.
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
          <label htmlFor="admin-patient-search" className="admin-filter-label">
            Search by Name or Email
          </label>
          <input
            id="admin-patient-search"
            type="search"
            className="form-control"
            placeholder="Search patients by name or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="dashboard-loading" role="status">
          <Loader2 size={20} className="spin-icon" aria-hidden="true" />
          <span>Loading patients...</span>
        </div>
      ) : patients.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Users size={24} />
          </span>
          <h3>No Patients Found</h3>
          <p>No registered patient accounts match your search.</p>
        </div>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Appointments</th>
                <th>Account</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => {
                const isBusy = busyId === patient.id;
                return (
                  <tr key={patient.id}>
                    <td>
                      <strong>{patient.name}</strong>
                      <div className="record-item-meta">{patient.email}</div>
                    </td>
                    <td>{patient.phone || '—'}</td>
                    <td>{formatDate(patient.createdAt)}</td>
                    <td>{patient.appointmentCount ?? 0}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          patient.isActive
                            ? 'account-badge--active'
                            : 'account-badge--inactive'
                        }`}
                      >
                        {patient.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setViewPatient(patient)}
                        >
                          <Eye size={14} aria-hidden="true" />
                          View
                        </button>
                        {patient.isActive ? (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm btn-danger-outline"
                            disabled={isBusy}
                            onClick={() => setDeactivateTarget(patient)}
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(patient, true)}
                          >
                            Activate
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

      {viewPatient && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-view-patient-title"
          onClick={() => setViewPatient(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Close patient details"
              onClick={() => setViewPatient(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="doctor-modal-body">
              <h2 id="admin-view-patient-title">{viewPatient.name}</h2>
              <p className="doctor-modal-qual">{viewPatient.email}</p>
              <div className="doctor-modal-details">
                <p className="doctor-modal-detail-row">
                  <strong>Phone:</strong> {viewPatient.phone || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Joined:</strong> {formatDate(viewPatient.createdAt)}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Status:</strong>{' '}
                  {viewPatient.isActive ? 'Active' : 'Inactive'}
                </p>
              </div>

              <h3>Basic Appointment History</h3>
              {viewPatient.appointmentHistory?.length > 0 ? (
                <div className="history-mini-list">
                  {viewPatient.appointmentHistory.map((item) => (
                    <div key={item.id} className="history-mini-item">
                      <div>
                        <strong>{item.doctorName}</strong> &middot;{' '}
                        {item.department}
                        <div className="record-item-meta">
                          {formatDate(item.date)} &middot; {item.timeSlot}
                        </div>
                      </div>
                      <span className={`status-badge status-badge--${item.status}`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="form-helper">No appointments recorded yet.</p>
              )}

              <div className="profile-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setViewPatient(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deactivateTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-pat-confirm-title"
          onClick={() => setDeactivateTarget(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-modal-body">
              <h2 id="admin-pat-confirm-title">Confirm Account Deactivation</h2>
              <p>
                Are you sure you want to deactivate{' '}
                <strong>{deactivateTarget.name}</strong>&apos;s account? They
                will no longer be able to sign in until reactivated.
              </p>
              <div className="confirm-modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setDeactivateTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={busyId === deactivateTarget.id}
                  onClick={() => handleToggleStatus(deactivateTarget, false)}
                >
                  Confirm Deactivate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ManagePatients;
