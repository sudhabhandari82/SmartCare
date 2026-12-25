import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CalendarX2,
  Loader2,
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
import { getAdminReports } from '../../services/adminService';

function AdminReports() {
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadReports() {
      setIsLoading(true);
      setError('');
      try {
        const data = await getAdminReports();
        if (isMounted) setReport(data);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load reports.'
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadReports();
    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <section className="panel-card">
        <div className="dashboard-loading" role="status">
          <Loader2 size={22} className="spin-icon" aria-hidden="true" />
          <span>Generating reports from database...</span>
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

  const summary = report?.summary || {};
  const doctorWise = report?.doctorWise || [];
  const departmentWise = report?.departmentWise || [];

  return (
    <>
      <section className="dashboard-stats-grid" aria-label="Report summary">
        <article className="stat-card">
          <div>
            <p className="stat-card-label">Total Appointments</p>
            <p className="stat-card-value">{summary.total ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--teal" aria-hidden="true">
            <CalendarDays size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Completed</p>
            <p className="stat-card-value">{summary.completed ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--success" aria-hidden="true">
            <CalendarCheck2 size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Cancelled</p>
            <p className="stat-card-value">{summary.cancelled ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--warning" aria-hidden="true">
            <CalendarX2 size={20} />
          </span>
        </article>

        <article className="stat-card">
          <div>
            <p className="stat-card-label">Pending</p>
            <p className="stat-card-value">{summary.pending ?? 0}</p>
          </div>
          <span className="stat-card-icon stat-card-icon--blue" aria-hidden="true">
            <CalendarClock size={20} />
          </span>
        </article>
      </section>

      <div className="admin-charts-grid">
        <section className="panel-card" aria-labelledby="doc-wise-heading">
          <div className="panel-header">
            <div>
              <h2 id="doc-wise-heading" className="panel-title">
                Doctor-wise Appointment Count
              </h2>
              <p className="panel-subtitle">Aggregated from real records</p>
            </div>
          </div>

          {doctorWise.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={doctorWise}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <BarChart3 size={22} />
              </span>
              <h3>No Doctor Appointment Data</h3>
              <p>
                Doctor-wise appointment counts will display here once bookings
                are recorded.
              </p>
            </div>
          )}
        </section>

        <section className="panel-card" aria-labelledby="dept-wise-heading">
          <div className="panel-header">
            <div>
              <h2 id="dept-wise-heading" className="panel-title">
                Department-wise Appointment Count
              </h2>
              <p className="panel-subtitle">Aggregated from real records</p>
            </div>
          </div>

          {departmentWise.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentWise}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="department" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <BarChart3 size={22} />
              </span>
              <h3>No Department Appointment Data</h3>
              <p>
                Department-wise totals will display here once bookings are
                recorded.
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default AdminReports;
