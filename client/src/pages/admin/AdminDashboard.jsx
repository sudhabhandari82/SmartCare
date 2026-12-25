import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  Stethoscope,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getAdminStats } from '../../services/adminService';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadStats() {
      setIsLoading(true);
      setError('');
      try {
        const data = await getAdminStats();
        if (isMounted) setStats(data);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load admin dashboard statistics.'
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadStats();
    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <section className="panel-card">
        <div className="dashboard-loading" role="status">
          <Loader2 size={22} className="spin-icon" aria-hidden="true" />
          <span>Loading hospital overview...</span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <div className="dashboard-alert dashboard-alert--error" role="alert">
        <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
        <span>{error}</span>
      </div>
    );
  }

  const counts = stats?.counts || {};
  const appointmentsByStatus = stats?.appointmentsByStatus || [];
  const patientRegistrations = stats?.patientRegistrations || [];
  const recentAppointments = stats?.recentAppointments || [];
  const recentPatients = stats?.recentPatients || [];
  const pendingAlerts = stats?.pendingDoctorAlerts || [];

  const hasAppointmentData = appointmentsByStatus.some((item) => item.count > 0);
  const hasRegistrationData = patientRegistrations.length > 0;

  return (
    <>
      {pendingAlerts.length > 0 && (
        <div
          className="dashboard-alert dashboard-alert--info dashboard-alert--with-action"
          role="status"
        >
          <Clock size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>
            <strong>{counts.pendingDoctors}</strong> doctor application
            {counts.pendingDoctors === 1 ? '' : 's'} awaiting administrator
            approval.
          </span>
          <Link
            to="/admin/doctors"
            className="btn btn-primary btn-sm alert-banner-action"
          >
            Review Approvals
          </Link>
        </div>
      )}

      <section className="admin-kpi-grid" aria-label="Hospital KPIs">
        <article className="stat-card">
          <div>
            <p className="stat-card-label">Total Patients</p>
            <p className="stat-card-value">{counts.totalPatients ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--teal" aria-hidden="true">
            <Users size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Total Doctors</p>
            <p className="stat-card-value">{counts.totalDoctors ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--blue" aria-hidden="true">
            <Stethoscope size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Approved Doctors</p>
            <p className="stat-card-value">{counts.approvedDoctors ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--success" aria-hidden="true">
            <CheckCircle2 size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Pending Approvals</p>
            <p className="stat-card-value">{counts.pendingDoctors ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--warning" aria-hidden="true">
            <Clock size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Total Appointments</p>
            <p className="stat-card-value">{counts.totalAppointments ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--teal" aria-hidden="true">
            <CalendarDays size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Pending Appointments</p>
            <p className="stat-card-value">{counts.pendingAppointments ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--warning" aria-hidden="true">
            <CalendarClock size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Completed Appointments</p>
            <p className="stat-card-value">{counts.completedAppointments ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--success" aria-hidden="true">
            <CalendarCheck2 size={20} />
          </span>
        </article>
      </section>

      <div className="admin-charts-grid">
        <section className="panel-card" aria-labelledby="status-chart-heading">
          <div className="panel-header">
            <div>
              <h2 id="status-chart-heading" className="panel-title">
                Appointments by Status
              </h2>
              <p className="panel-subtitle">Live counts from database</p>
            </div>
          </div>

          {hasAppointmentData ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={appointmentsByStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <CalendarDays size={22} />
              </span>
              <h3>No Appointment Data Yet</h3>
              <p>
                Appointment status distribution will render here once bookings
                exist in the database.
              </p>
            </div>
          )}
        </section>

        <section className="panel-card" aria-labelledby="reg-chart-heading">
          <div className="panel-header">
            <div>
              <h2 id="reg-chart-heading" className="panel-title">
                Patient Registration Overview
              </h2>
              <p className="panel-subtitle">Monthly registrations</p>
            </div>
          </div>

          {hasRegistrationData ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={patientRegistrations}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="patients" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <Users size={22} />
              </span>
              <h3>No Patient Registrations Yet</h3>
              <p>
                Monthly patient registration totals will display here as
                patients register.
              </p>
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-grid-2">
        <section className="panel-card" aria-labelledby="recent-appts-heading">
          <div className="panel-header">
            <div>
              <h2 id="recent-appts-heading" className="panel-title">
                Recent Appointments
              </h2>
              <p className="panel-subtitle">Latest 5 records</p>
            </div>
            <Link to="/admin/appointments" className="btn btn-outline btn-sm">
              View All
            </Link>
          </div>

          {recentAppointments.length === 0 ? (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <CalendarClock size={22} />
              </span>
              <h3>No Recent Appointments</h3>
              <p>Appointments created in the system will appear here.</p>
            </div>
          ) : (
            <div className="record-list">
              {recentAppointments.map((item) => (
                <article key={item.id} className="record-item">
                  <div className="record-item-main">
                    <p className="record-item-title">
                      {item.patientName} &rarr; {item.doctorName}
                    </p>
                    <p className="record-item-meta">
                      {item.department} &middot; {formatDate(item.appointmentDate || item.date)} &middot;{' '}
                      {item.startTime ? `${item.startTime} – ${item.endTime}` : item.timeSlot}
                    </p>
                  </div>
                  <span className={`status-badge status-badge--${(item.status || 'Pending').toLowerCase()}`}>
                    {item.status}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="panel-card" aria-labelledby="recent-patients-heading">
          <div className="panel-header">
            <div>
              <h2 id="recent-patients-heading" className="panel-title">
                Recently Registered Patients
              </h2>
              <p className="panel-subtitle">Latest 5 accounts</p>
            </div>
            <Link to="/admin/patients" className="btn btn-outline btn-sm">
              View All
            </Link>
          </div>

          {recentPatients.length === 0 ? (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <Users size={22} />
              </span>
              <h3>No Patients Registered</h3>
              <p>Newly registered patient accounts will appear here.</p>
            </div>
          ) : (
            <div className="record-list">
              {recentPatients.map((patient) => (
                <article key={patient.id} className="record-item">
                  <div className="record-item-main">
                    <p className="record-item-title">{patient.name}</p>
                    <p className="record-item-meta">
                      {patient.email} &middot; Joined{' '}
                      {formatDate(patient.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`status-badge ${
                      patient.isActive
                        ? 'account-badge--active'
                        : 'account-badge--inactive'
                    }`}
                  >
                    {patient.isActive ? 'Active' : 'Inactive'}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default AdminDashboard;
