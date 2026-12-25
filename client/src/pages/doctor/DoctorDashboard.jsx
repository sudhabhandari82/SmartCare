import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Info,
  Loader2,
  UserCog,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDoctorAppointments } from '../../services/doctorService';

function isToday(dateValue) {
  if (!dateValue) return false;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  return (
    parsed.getFullYear() === today.getFullYear() &&
    parsed.getMonth() === today.getMonth() &&
    parsed.getDate() === today.getDate()
  );
}

function DoctorDashboard() {
  const { user } = useAuth();
  const { doctorData } = useOutletContext();
  const [appointments, setAppointments] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const doctorName = doctorData?.user?.name || user?.name || 'Doctor';
  const specialization = doctorData?.profile?.specialization || '';

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      setIsLoading(true);
      setError('');
      try {
        const result = await getDoctorAppointments();
        if (!isMounted) return;
        setApiAvailable(result.available);
        setAppointments(result.data);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.message ||
            'Unable to load appointment statistics right now.'
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (!apiAvailable) {
      return {
        total: '—',
        pending: '—',
        accepted: '—',
        completed: '—',
      };
    }

    return {
      total: appointments.length,
      pending: appointments.filter(
        (item) => item.status?.toLowerCase() === 'pending'
      ).length,
      accepted: appointments.filter(
        (item) => item.status?.toLowerCase() === 'accepted'
      ).length,
      completed: appointments.filter(
        (item) => item.status?.toLowerCase() === 'completed'
      ).length,
    };
  }, [appointments, apiAvailable]);

  const todaysAppointments = useMemo(() => {
    if (!apiAvailable) return [];
    return appointments.filter((item) => isToday(item.appointmentDate || item.date));
  }, [appointments, apiAvailable]);

  const upcomingAppointments = useMemo(() => {
    if (!apiAvailable) return [];
    return appointments
      .filter((item) => {
        const status = item.status?.toLowerCase();
        return status === 'pending' || status === 'accepted';
      })
      .slice(0, 5);
  }, [appointments, apiAvailable]);

  const recentActivity = useMemo(() => {
    if (!apiAvailable) return [];
    return appointments.slice(0, 4);
  }, [appointments, apiAvailable]);

  return (
    <>
      <section className="welcome-banner" aria-label="Doctor welcome banner">
        <div>
          <h1>Welcome, {doctorName}</h1>
          <p>
            {specialization
              ? `${specialization} · Manage your consultation schedule and patient care.`
              : 'Manage your consultation schedule, availability, and patient care.'}
          </p>
        </div>
        <Link to="/doctor/appointments" className="btn btn-primary">
          <CalendarDays size={16} aria-hidden="true" />
          View Appointments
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
            today&apos;s schedule cannot be loaded. No placeholder statistics are
            displayed.
          </span>
        </div>
      )}

      <section className="dashboard-stats-grid" aria-label="Appointment statistics">
        <article className="stat-card">
          <div>
            <p className="stat-card-label">Total Appointments</p>
            <p className="stat-card-value">{isLoading ? '…' : stats.total}</p>
            <p className="stat-card-hint">
              {apiAvailable ? 'Assigned to you' : 'Awaiting API'}
            </p>
          </div>
          <span className="stat-card-icon stat-card-icon--teal" aria-hidden="true">
            <CalendarDays size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Pending Requests</p>
            <p className="stat-card-value">{isLoading ? '…' : stats.pending}</p>
            <p className="stat-card-hint">
              {apiAvailable ? 'Awaiting response' : 'Awaiting API'}
            </p>
          </div>
          <span className="stat-card-icon stat-card-icon--warning" aria-hidden="true">
            <CalendarCheck2 size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Accepted</p>
            <p className="stat-card-value">{isLoading ? '…' : stats.accepted}</p>
            <p className="stat-card-hint">
              {apiAvailable ? 'Confirmed visits' : 'Awaiting API'}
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
      </section>

      <div className="dashboard-grid-2">
        <section className="panel-card" aria-labelledby="today-heading">
          <div className="panel-header">
            <div>
              <h2 id="today-heading" className="panel-title">
                Today&apos;s Appointments
              </h2>
              <p className="panel-subtitle">Scheduled visits for today</p>
            </div>
            <Link to="/doctor/appointments" className="btn btn-outline btn-sm">
              Manage
            </Link>
          </div>

          {isLoading ? (
            <div className="dashboard-loading" role="status">
              <Loader2 size={20} className="spin-icon" aria-hidden="true" />
              <span>Loading today&apos;s schedule...</span>
            </div>
          ) : todaysAppointments.length > 0 ? (
            <div className="record-list">
              {todaysAppointments.map((item) => (
                <article key={item.id || item._id} className="record-item">
                  <div className="record-item-main">
                    <p className="record-item-title">
                      {item.patientName || 'Patient'}
                    </p>
                    <p className="record-item-meta">
                      {item.startTime ? `${item.startTime} – ${item.endTime}` : item.time || 'Time TBA'}
                    </p>
                  </div>
                  <span
                    className={`status-badge status-badge--${(
                      item.status || 'pending'
                    ).toLowerCase()}`}
                  >
                    {item.status || 'Pending'}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <CalendarClock size={22} />
              </span>
              <h3>No Appointments Today</h3>
              <p>
                {apiAvailable
                  ? 'You do not have any consultations scheduled for today.'
                  : 'Today’s consultation list will appear here once appointment APIs are implemented.'}
              </p>
            </div>
          )}
        </section>

        <section className="panel-card" aria-labelledby="doc-activity-heading">
          <div className="panel-header">
            <div>
              <h2 id="doc-activity-heading" className="panel-title">
                Recent Activity
              </h2>
              <p className="panel-subtitle">Latest consultation events</p>
            </div>
          </div>

          {recentActivity.length > 0 ? (
            <ul className="activity-list">
              {recentActivity.map((item, index) => (
                <li key={item.id || item._id || index} className="activity-item">
                  <span className="activity-dot" aria-hidden="true" />
                  <div className="record-item-main">
                    <p className="record-item-title">
                      {item.patientName || 'Appointment update'}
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
                Incoming requests and status changes will be displayed here
                automatically.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="panel-card" aria-labelledby="upcoming-heading">
        <div className="panel-header">
          <div>
            <h2 id="upcoming-heading" className="panel-title">
              Upcoming Appointments
            </h2>
            <p className="panel-subtitle">Pending and accepted consultations</p>
          </div>
        </div>

        {upcomingAppointments.length > 0 ? (
          <div className="record-list">
            {upcomingAppointments.map((item) => (
              <article key={item.id || item._id} className="record-item">
                <div className="record-item-main">
                  <p className="record-item-title">
                    {item.patientName || 'Patient'}
                  </p>
                  <p className="record-item-meta">
                    {item.appointmentDate || item.date || 'Date TBA'}{' '}
                    {item.startTime ? `at ${item.startTime}` : item.time ? `at ${item.time}` : ''}
                  </p>
                </div>
                <span
                  className={`status-badge status-badge--${(
                    item.status || 'pending'
                  ).toLowerCase()}`}
                >
                  {item.status || 'Pending'}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="dashboard-empty">
            <span className="dashboard-empty-icon" aria-hidden="true">
              <CalendarDays size={22} />
            </span>
            <h3>No Upcoming Appointments</h3>
            <p>
              {apiAvailable
                ? 'There are no pending or accepted consultations right now.'
                : 'Upcoming appointments will sync once backend scheduling is connected.'}
            </p>
          </div>
        )}
      </section>

      <section className="panel-card dashboard-section-gap" aria-labelledby="doctor-quick-actions">
        <div className="panel-header">
          <div>
            <h2 id="doctor-quick-actions" className="panel-title">
              Quick Actions
            </h2>
            <p className="panel-subtitle">Shortcuts to manage your practice</p>
          </div>
        </div>

        <div className="quick-actions-grid quick-actions-grid--4">
          <Link to="/doctor/appointments" className="quick-action-card">
            <span className="quick-action-icon" aria-hidden="true">
              <CalendarDays size={19} />
            </span>
            <div>
              <p className="quick-action-title">View Appointments</p>
              <p className="quick-action-desc">Review requests</p>
            </div>
          </Link>

          <Link to="/doctor/availability" className="quick-action-card">
            <span className="quick-action-icon" aria-hidden="true">
              <CalendarClock size={19} />
            </span>
            <div>
              <p className="quick-action-title">Manage Availability</p>
              <p className="quick-action-desc">Set weekly slots</p>
            </div>
          </Link>

          <Link to="/doctor/patients" className="quick-action-card">
            <span className="quick-action-icon" aria-hidden="true">
              <Users size={19} />
            </span>
            <div>
              <p className="quick-action-title">View Patients</p>
              <p className="quick-action-desc">Your patient list</p>
            </div>
          </Link>

          <Link to="/doctor/profile" className="quick-action-card">
            <span className="quick-action-icon" aria-hidden="true">
              <UserCog size={19} />
            </span>
            <div>
              <p className="quick-action-title">Edit Profile</p>
              <p className="quick-action-desc">Update bio &amp; details</p>
            </div>
          </Link>
        </div>
      </section>
    </>
  );
}

export default DoctorDashboard;
