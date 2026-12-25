import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Baby,
  Bone,
  Brain,
  Building2,
  CheckCircle2,
  Edit3,
  HeartPulse,
  Loader2,
  Plus,
  Smile,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  createDepartment,
  getAdminDepartments,
  updateDepartment,
  updateDepartmentStatus,
} from '../../services/adminService';

const ICON_OPTIONS = [
  { name: 'HeartPulse', Icon: HeartPulse },
  { name: 'Brain', Icon: Brain },
  { name: 'Bone', Icon: Bone },
  { name: 'Baby', Icon: Baby },
  { name: 'Smile', Icon: Smile },
  { name: 'Activity', Icon: Activity },
  { name: 'Stethoscope', Icon: Stethoscope },
  { name: 'Building2', Icon: Building2 },
];

const ICON_MAP = Object.fromEntries(
  ICON_OPTIONS.map((item) => [item.name, item.Icon])
);

const INITIAL_FORM = {
  name: '',
  description: '',
  icon: 'Stethoscope',
};

function ManageDepartments() {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadDepartments = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const list = await getAdminDepartments();
      setDepartments(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load departments.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  const openAddModal = () => {
    setEditingDept(null);
    setFormData(INITIAL_FORM);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      description: dept.description,
      icon: dept.icon || 'Stethoscope',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setFormError('Department name must be at least 2 characters.');
      return;
    }
    if (!formData.description.trim() || formData.description.trim().length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }

    setIsSaving(true);
    setFormError('');
    setError('');
    setSuccess('');

    try {
      if (editingDept) {
        await updateDepartment(editingDept.id, formData);
        setSuccess(`Department "${formData.name.trim()}" updated.`);
      } else {
        await createDepartment(formData);
        setSuccess(`Department "${formData.name.trim()}" created.`);
      }
      setIsModalOpen(false);
      await loadDepartments();
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Unable to save department.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (dept) => {
    setBusyId(dept.id);
    setError('');
    setSuccess('');
    try {
      await updateDepartmentStatus(dept.id, !dept.isActive);
      setSuccess(
        `Department "${dept.name}" ${
          dept.isActive ? 'deactivated' : 'activated'
        }.`
      );
      await loadDepartments();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update department status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="panel-card" aria-label="Manage departments">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">Manage Departments</h1>
          <p className="panel-subtitle">
            Add, edit, and activate/deactivate departments without duplicate
            names
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} aria-hidden="true" />
          Add Department
        </button>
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

      {isLoading ? (
        <div className="dashboard-loading" role="status">
          <Loader2 size={20} className="spin-icon" aria-hidden="true" />
          <span>Loading departments...</span>
        </div>
      ) : departments.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Building2 size={24} />
          </span>
          <h3>No Departments Added Yet</h3>
          <p>
            Create hospital departments such as Cardiology, Neurology,
            Orthopedics, Pediatrics, Dermatology, or General Medicine.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={openAddModal}>
            <Plus size={15} aria-hidden="true" />
            Add First Department
          </button>
        </div>
      ) : (
        <div className="department-admin-grid">
          {departments.map((dept) => {
            const IconComponent = ICON_MAP[dept.icon] || Stethoscope;
            return (
              <article key={dept.id} className="department-admin-card">
                <div className="department-admin-head">
                  <span className="department-admin-icon" aria-hidden="true">
                    <IconComponent size={22} />
                  </span>
                  <span
                    className={`status-badge ${
                      dept.isActive
                        ? 'account-badge--active'
                        : 'account-badge--inactive'
                    }`}
                  >
                    {dept.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <h3>{dept.name}</h3>
                <p className="department-admin-desc">{dept.description}</p>

                <div className="department-admin-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => openEditModal(dept)}
                  >
                    <Edit3 size={14} aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      dept.isActive
                        ? 'btn-outline btn-danger-outline'
                        : 'btn-secondary'
                    }`}
                    disabled={busyId === dept.id}
                    onClick={() => handleToggleStatus(dept)}
                  >
                    {dept.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dept-modal-title"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="doctor-modal-body">
              <div className="modal-header-row">
                <h2 id="dept-modal-title">
                  {editingDept ? 'Edit Department' : 'Add Department'}
                </h2>
                <button
                  type="button"
                  className="modal-close-btn"
                  aria-label="Close department dialog"
                  onClick={() => setIsModalOpen(false)}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {formError && (
                <div className="dashboard-alert dashboard-alert--error" role="alert">
                  <AlertCircle size={16} className="dashboard-alert-icon" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <form className="profile-form" onSubmit={handleSave} noValidate>
                <div className="form-group">
                  <label htmlFor="dept-name" className="form-label">
                    Department Name
                  </label>
                  <input
                    id="dept-name"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Cardiology"
                    value={formData.name}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        name: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="dept-desc" className="form-label">
                    Description
                  </label>
                  <textarea
                    id="dept-desc"
                    className="form-control cancel-reason-textarea"
                    placeholder="Short overview of services provided..."
                    value={formData.description}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <span className="form-label">Department Icon</span>
                  <div className="icon-picker-grid" role="group" aria-label="Choose icon">
                    {ICON_OPTIONS.map(({ name, Icon }) => (
                      <button
                        key={name}
                        type="button"
                        aria-label={name}
                        aria-pressed={formData.icon === name}
                        className={`icon-picker-btn${
                          formData.icon === name ? ' icon-picker-btn--active' : ''
                        }`}
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, icon: name }))
                        }
                      >
                        <Icon size={18} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="confirm-modal-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={isSaving}>
                    {isSaving ? 'Saving...' : editingDept ? 'Update Department' : 'Create Department'}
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

export default ManageDepartments;
