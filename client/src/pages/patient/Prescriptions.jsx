import { useEffect, useState } from 'react';
import { AlertCircle, Info, Loader2, Pill } from 'lucide-react';
import { getPrescriptions } from '../../services/patientService';

function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadPrescriptions() {
      setIsLoading(true);
      setError('');
      try {
        const result = await getPrescriptions();
        if (!isMounted) return;
        setApiAvailable(result.available);
        setPrescriptions(result.data);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.message ||
            'Unable to load prescriptions right now.'
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadPrescriptions();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="panel-card" aria-label="Prescriptions">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">Prescriptions</h1>
          <p className="panel-subtitle">
            Medications, dosages, and doctor instructions issued for your care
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
          <span>Loading prescriptions...</span>
        </div>
      ) : !apiAvailable ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Info size={24} />
          </span>
          <h3>Prescriptions API Not Connected Yet</h3>
          <p>
            The frontend service (`GET /api/patients/prescriptions`) is ready.
            Once prescription endpoints are implemented, issued medications and
            instructions will be listed here.
          </p>
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Pill size={24} />
          </span>
          <h3>No Prescriptions Yet</h3>
          <p>
            Prescriptions issued after completed consultations will appear in
            this table.
          </p>
        </div>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Doctor</th>
                <th>Medication</th>
                <th>Dosage</th>
                <th>Instructions</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.map((item) => (
                <tr key={item.id || item._id}>
                  <td>{item.date || '—'}</td>
                  <td>{item.doctorName || '—'}</td>
                  <td>{item.medicationName || '—'}</td>
                  <td>{item.dosage || '—'}</td>
                  <td>{item.instructions || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Prescriptions;
