import { useEffect, useState } from 'react';
import { AlertCircle, FileText, Info, Loader2 } from 'lucide-react';
import { getMedicalHistory } from '../../services/patientService';

function MedicalHistory() {
  const [records, setRecords] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadHistory() {
      setIsLoading(true);
      setError('');
      try {
        const result = await getMedicalHistory();
        if (!isMounted) return;
        setApiAvailable(result.available);
        setRecords(result.data);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.message ||
            'Unable to load medical history right now.'
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadHistory();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="panel-card" aria-label="Medical history">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">Medical History</h1>
          <p className="panel-subtitle">
            Consultation records, diagnoses, and visit notes
          </p>
        </div>
      </div>

      {error && (
        <div className="dashboard-alert dashboard-alert--error" role="alert">
          <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="dashboard-loading" role="status">
          <Loader2 size={20} className="spin-icon" aria-hidden="true" />
          <span>Loading medical history...</span>
        </div>
      ) : !apiAvailable ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Info size={24} />
          </span>
          <h3>Medical History API Not Connected Yet</h3>
          <p>
            The frontend service (`GET /api/patients/medical-history`) is ready.
            Once doctors record consultations in the backend, your diagnoses and
            visit details will appear here.
          </p>
        </div>
      ) : records.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <FileText size={24} />
          </span>
          <h3>No Medical Records Found</h3>
          <p>
            Your completed consultation notes and diagnoses will be displayed
            here once recorded.
          </p>
        </div>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Doctor</th>
                <th>Diagnosis / Notes</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id || record._id}>
                  <td>{record.date || '—'}</td>
                  <td>{record.doctorName || '—'}</td>
                  <td>{record.diagnosis || record.notes || '—'}</td>
                  <td>{record.details || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default MedicalHistory;
