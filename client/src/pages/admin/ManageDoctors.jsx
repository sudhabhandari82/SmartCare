import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  Loader2,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  approveDoctor,
  getAdminDoctors,
  rejectDoctor,
  updateDoctorStatus,
} from '../../services/adminService';
import { DOCTOR_SPECIALIZATIONS } from '../../utils/authValidation';

function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');
  const [approvalStatus, setApprovalStatus] = useState('All');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [viewDoctor, setViewDoctor] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const loadDoctors = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (specialization !== 'All') params.specialization = specialization;
      if (approvalStatus !== 'All') params.approvalStatus = approvalStatus;

      const list = await getAdminDoctors(params);
      setDoctors(list);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load doctors list.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, specialization, approvalStatus]);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleApprove = async (doctor) => {
    setBusyId(doctor.id);
    setError('');
    setSuccess('');
    try {
      await approveDoctor(doctor.id);
      setSuccess(`${doctor.name} has been approved.`);
      await loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve doctor.');
    } finally {
      setBusyId(null);
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;
    const { type, doctor } = confirmAction;
    setBusyId(doctor.id);
    setError('');
    setSuccess('');

    try {
      if (type === 'reject') {
        await rejectDoctor(doctor.id);
        setSuccess(`${doctor.name} has been rejected.`);
      } else if (type === 'deactivate') {
        await updateDoctorStatus(doctor.id, false);
        setSuccess(`${doctor.name}'s account has been deactivated.`);
      }
      await loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    } finally {
      setBusyId(null);
      setConfirmAction(null);
    }
  };

  const handleActivate = async (doctor) => {
    setBusyId(doctor.id);
    setError('');
    setSuccess('');
    try {
      await updateDoctorStatus(doctor.id, true);
      setSuccess(`${doctor.name}'s account has been activated.`);
      await loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to activate doctor.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="panel-card" aria-label="Manage doctors">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">Manage Doctors</h1>
          <p className="panel-subtitle">
            Review applications, approve or reject pending doctors, and manage
            account status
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
          <label htmlFor="admin-doc-search" className="admin-filter-label">
            Search by Name
          </label>
          <input
            id="admin-doc-search"
            type="search"
            className="form-control"
            placeholder="Search doctors..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="admin-filter-field">
          <label htmlFor="admin-doc-spec" className="admin-filter-label">
            Specialization
          </label>
          <select
            id="admin-doc-spec"
            className="form-control"
            value={specialization}
            onChange={(event) => setSpecialization(event.target.value)}
          >
            <option value="All">All Specializations</option>
            {DOCTOR_SPECIALIZATIONS.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-filter-field">
          <label htmlFor="admin-doc-status" className="admin-filter-label">
            Approval Status
          </label>
          <select
            id="admin-doc-status"
            className="form-control"
            value={approvalStatus}
            onChange={(event) => setApprovalStatus(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="dashboard-loading" role="status">
          <Loader2 size={20} className="spin-icon" aria-hidden="true" />
          <span>Loading doctors...</span>
        </div>
      ) : doctors.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Stethoscope size={24} />
          </span>
          <h3>No Doctors Found</h3>
          <p>No registered doctor accounts match your current filters.</p>
        </div>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>Approval</th>
                <th>Account</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => {
                const isBusy = busyId === doctor.id;
                const statusBadge =
                  doctor.approvalStatus === 'approved'
                    ? 'status-badge--completed'
                    : doctor.approvalStatus === 'rejected'
                      ? 'status-badge--rejected'
                      : 'status-badge--pending';

                return (
                  <tr key={doctor.id}>
                    <td>
                      <strong>{doctor.name}</strong>
                      <div className="record-item-meta">{doctor.email}</div>
                    </td>
                    <td>{doctor.profile?.specialization || '—'}</td>
                    <td>{doctor.profile?.qualification || '—'}</td>
                    <td>
                      {doctor.profile?.experience !== undefined
                        ? `${doctor.profile.experience} yrs`
                        : '—'}
                    </td>
                    <td>
                      <span className={`status-badge ${statusBadge}`}>
                        {doctor.approvalStatus}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          doctor.isActive
                            ? 'account-badge--active'
                            : 'account-badge--inactive'
                        }`}
                      >
                        {doctor.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setViewDoctor(doctor)}
                        >
                          <Eye size={14} aria-hidden="true" />
                          View
                        </button>

                        {doctor.approvalStatus === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={isBusy}
                              onClick={() => handleApprove(doctor)}
                            >
                              <Check size={14} aria-hidden="true" />
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm btn-danger-outline"
                              disabled={isBusy}
                              onClick={() =>
                                setConfirmAction({ type: 'reject', doctor })
                              }
                            >
                              <X size={14} aria-hidden="true" />
                              Reject
                            </button>
                          </>
                        )}

                        {doctor.approvalStatus === 'approved' &&
                          (doctor.isActive ? (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm btn-danger-outline"
                              disabled={isBusy}
                              onClick={() =>
                                setConfirmAction({ type: 'deactivate', doctor })
                              }
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={isBusy}
                              onClick={() => handleActivate(doctor)}
                            >
                              Activate
                            </button>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {viewDoctor && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-view-doc-title"
          onClick={() => setViewDoctor(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Close doctor details"
              onClick={() => setViewDoctor(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="doctor-modal-body">
              <h2 id="admin-view-doc-title">{viewDoctor.name}</h2>
              <p className="doctor-modal-qual">{viewDoctor.email}</p>
              <div className="doctor-modal-details">
                <p className="doctor-modal-detail-row">
                  <strong>Phone:</strong> {viewDoctor.phone || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Specialization:</strong>{' '}
                  {viewDoctor.profile?.specialization || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Qualification:</strong>{' '}
                  {viewDoctor.profile?.qualification || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Experience:</strong>{' '}
                  {viewDoctor.profile?.experience !== undefined
                    ? `${viewDoctor.profile.experience} years`
                    : '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Approval Status:</strong> {viewDoctor.approvalStatus}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Account Status:</strong>{' '}
                  {viewDoctor.isActive ? 'Active' : 'Inactive'}
                </p>
              </div>
              {viewDoctor.profile?.bio && (
                <p className="doctor-modal-bio">{viewDoctor.profile.bio}</p>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setViewDoctor(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmAction && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-doc-confirm-title"
          onClick={() => setConfirmAction(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-modal-body">
              <h2 id="admin-doc-confirm-title">
                {confirmAction.type === 'reject'
                  ? 'Confirm Doctor Rejection'
                  : 'Confirm Account Deactivation'}
              </h2>
              <p>
                {confirmAction.type === 'reject'
                  ? `Are you sure you want to reject ${confirmAction.doctor.name}'s application? They will not be able to log in.`
                  : `Are you sure you want to deactivate ${confirmAction.doctor.name}'s account? Their existing records will remain preserved.`}
              </p>
              <div className="confirm-modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setConfirmAction(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={busyId === confirmAction.doctor.id}
                  onClick={executeConfirmedAction}
                >
                  {confirmAction.type === 'reject'
                    ? 'Confirm Reject'
                    : 'Confirm Deactivate'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ManageDoctors;
