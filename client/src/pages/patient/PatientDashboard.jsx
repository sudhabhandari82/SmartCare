import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  Stethoscope,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getPatientAppointments } from '../../services/patientService';

function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      setIsLoading(true);
      setError('');
      try {
        const result = await getPatientAppointments();
        if (!isMounted) return;
        setApiAvailable(result.available);
        setAppointments(result.data);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.message ||
            'Unable to load appointment data right now.'
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (!apiAvailable) {
      return {
        total: '—',
        upcoming: '—',
        completed: '—',
        pending: '—',
      };
    }

    const total = appointments.length;
    const pending = appointments.filter(
      (item) => item.status?.toLowerCase() === 'pending'
    ).length;
    const completed = appointments.filter(
      (item) => item.status?.toLowerCase() === 'completed'
    ).length;
    const upcoming = appointments.filter((item) => {
      const status = item.status?.toLowerCase();
      return status === 'accepted' || status === 'pending';
    }).length;

    return { total, upcoming, completed, pending };
  }, [appointments, apiAvailable]);

  const nextAppointment = useMemo(() => {
    if (!apiAvailable || appointments.length === 0) return null;
    return (
      appointments.find((item) => {
        const status = item.status?.toLowerCase();
        return status === 'accepted' || status === 'pending';
      }) || null
    );
  }, [appointments, apiAvailable]);

  const recentActivity = useMemo(() => {
    if (!apiAvailable || appointments.length === 0) return [];
    return appointments.slice(0, 4);
  }, [appointments, apiAvailable]);

  return (
    <>
      <section className="welcome-banner" aria-label="Welcome banner">
        <div>
          <h1>Welcome back, {user?.name || 'Patient'}</h1>
          <p>
            Manage your doctor discovery, appointments, and health records from
            your SmartCare dashboard.
          </p>
        </div>
        <Link to="/patient/book-appointment" className="btn btn-primary">
          <Stethoscope size={16} aria-hidden="true" />
          Book Appointment
        </Link>
      </section>

      {error && (
        <div className="dashboard-alert dashboard-alert--error" role="alert">
          <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!isLoading && !error && !apiAvailable && (
        <div className="dashboard-alert dashboard-alert--info" role="status">
          <Info size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>
            Appointment APIs are not connected yet, so appointment counts and
            activity cannot be loaded. No placeholder statistics are shown.
          </span>
        </div>
      )}

      <section className="dashboard-stats-grid" aria-label="Appointment statistics">
        <article className="stat-card">
          <div>
            <p className="stat-card-label">Total Appointments</p>
            <p className="stat-card-value">{isLoading ? '…' : stats.total}</p>
            <p className="stat-card-hint">
              {apiAvailable ? 'All recorded visits' : 'Awaiting API'}
            </p>
          </div>
          <span className="stat-card-icon stat-card-icon--teal" aria-hidden="true">
            <CalendarDays size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Upcoming</p>
            <p className="stat-card-value">{isLoading ? '…' : stats.upcoming}</p>
            <p className="stat-card-hint">
              {apiAvailable ? 'Pending & accepted' : 'Awaiting API'}
            </p>
          </div>
          <span className="stat-card-icon stat-card-icon--blue" aria-hidden="true">
            <CalendarClock size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Completed</p>
            <p className="stat-card-value">{isLoading ? '…' : stats.completed}</p>
            <p className="stat-card-hint">
              {apiAvailable ? 'Finished consultations' : 'Awaiting API'}
            </p>
          </div>
          <span className="stat-card-icon stat-card-icon--success" aria-hidden="true">
            <CheckCircle2 size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Pending</p>
            <p className="stat-card-value">{isLoading ? '…' : stats.pending}</p>
            <p className="stat-card-hint">
              {apiAvailable ? 'Awaiting confirmation' : 'Awaiting API'}
            </p>
          </div>
          <span className="stat-card-icon stat-card-icon--warning" aria-hidden="true">
            <CalendarCheck2 size={20} />
          </span>
        </article>
      </section>

      <div className="dashboard-grid-2">
        <section className="panel-card" aria-labelledby="next-appointment-heading">
          <div className="panel-header">
            <div>
              <h2 id="next-appointment-heading" className="panel-title">
                Next Appointment
              </h2>
              <p className="panel-subtitle">Your closest scheduled consultation</p>
            </div>
            <Link to="/patient/appointments" className="btn btn-outline btn-sm">
              View All
            </Link>
          </div>

          {isLoading ? (
            <div className="dashboard-loading" role="status">
              <Loader2 size={20} className="spin-icon" aria-hidden="true" />
              <span>Loading appointment summary...</span>
            </div>
          ) : nextAppointment ? (
            <div className="record-item">
              <div className="record-item-main">
                <p className="record-item-title">
                  {nextAppointment.doctorName || 'Doctor'}
                </p>
                <p className="record-item-meta">
                  {nextAppointment.specialization || nextAppointment.department || 'General'} &middot;{' '}
                  {nextAppointment.appointmentDate || nextAppointment.date || 'Date TBA'}{' '}
                  {nextAppointment.startTime ? `at ${nextAppointment.startTime}` : ''}
                </p>
              </div>
              <span
                className={`status-badge status-badge--${(
                  nextAppointment.status || 'pending'
                ).toLowerCase()}`}
              >
                {nextAppointment.status || 'Pending'}
              </span>
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <CalendarClock size={22} />
              </span>
              <h3>No Upcoming Appointments</h3>
              <p>
                {apiAvailable
                  ? 'You do not have any upcoming appointments scheduled right now.'
                  : 'Once the appointment scheduling API is connected, your next confirmed visit will appear here.'}
              </p>
              <Link to="/patient/doctors" className="btn btn-primary btn-sm">
                Find a Doctor
              </Link>
            </div>
          )}
        </section>

        <section className="panel-card" aria-labelledby="recent-activity-heading">
          <div className="panel-header">
            <div>
              <h2 id="recent-activity-heading" className="panel-title">
                Recent Activity
              </h2>
              <p className="panel-subtitle">Latest account updates</p>
            </div>
          </div>

          {recentActivity.length > 0 ? (
            <ul className="activity-list">
              {recentActivity.map((item, index) => (
                <li key={item.id || item._id || index} className="activity-item">
                  <span className="activity-dot" aria-hidden="true" />
                  <div className="record-item-main">
                    <p className="record-item-title">
                      {item.doctorName || 'Consultation update'}
                    </p>
                    <p className="record-item-meta">
                      Status: {item.status || 'Updated'}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <Activity size={22} />
              </span>
              <h3>No Recent Activity</h3>
              <p>
                Appointment requests, updates, and consultation events will be
                listed here automatically.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="panel-card" aria-labelledby="quick-actions-heading">
        <div className="panel-header">
          <div>
            <h2 id="quick-actions-heading" className="panel-title">
              Quick Actions
            </h2>
            <p className="panel-subtitle">Shortcuts to key patient tools</p>
          </div>
        </div>

        <div className="quick-actions-grid">
          <Link to="/patient/doctors" className="quick-action-card">
            <span className="quick-action-icon" aria-hidden="true">
              <Stethoscope size={20} />
            </span>
            <div>
              <p className="quick-action-title">Find a Doctor</p>
              <p className="quick-action-desc">Browse approved specialists</p>
            </div>
          </Link>

          <Link to="/patient/appointments" className="quick-action-card">
            <span className="quick-action-icon" aria-hidden="true">
              <CalendarDays size={20} />
            </span>
            <div>
              <p className="quick-action-title">View Appointments</p>
              <p className="quick-action-desc">Track upcoming &amp; past visits</p>
            </div>
          </Link>

          <Link to="/patient/medical-history" className="quick-action-card">
            <span className="quick-action-icon" aria-hidden="true">
              <FileText size={20} />
            </span>
            <div>
              <p className="quick-action-title">View Medical History</p>
              <p className="quick-action-desc">Review consultation notes</p>
            </div>
          </Link>
        </div>
      </section>
    </>
  );
}

export default PatientDashboard;
