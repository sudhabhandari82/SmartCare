import { useEffect, useState } from 'react';
import { AlertCircle, Info, Loader2, Users, X } from 'lucide-react';
import { getDoctorPatients } from '../../services/doctorService';

function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPatients() {
      setIsLoading(true);
      setError('');
      try {
        const result = await getDoctorPatients();
        if (!isMounted) return;
        setApiAvailable(result.available);
        setPatients(result.data);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.message ||
            'Unable to retrieve your patient list.'
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadPatients();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="panel-card" aria-label="Doctor patients">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">My Patients</h1>
          <p className="panel-subtitle">
            Only patients associated with your appointments are displayed here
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
          <span>Loading associated patients...</span>
        </div>
      ) : !apiAvailable ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Info size={24} />
          </span>
          <h3>Doctor Patients API Not Connected Yet</h3>
          <p>
            The frontend service (`GET /api/doctors/patients`) is ready. Once
            appointment and patient-scoping APIs are implemented on the backend,
            patients linked to your appointments will appear here.
          </p>
        </div>
      ) : patients.length === 0 ? (
        <div className="dashboard-empty">
          <span className="dashboard-empty-icon" aria-hidden="true">
            <Users size={24} />
          </span>
          <h3>No Patients Yet</h3>
          <p>
            Patients who book appointments with you will automatically appear in
            this directory.
          </p>
        </div>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Contact</th>
                <th>Last Appointment</th>
                <th>Appointments</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id || patient._id}>
                  <td>{patient.name || 'Patient'}</td>
                  <td>{patient.phone || patient.email || '—'}</td>
                  <td>{patient.lastAppointmentDate || '—'}</td>
                  <td>
                    {Array.isArray(patient.appointmentHistory)
                      ? patient.appointmentHistory.length
                      : patient.appointmentCount ?? 0}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setSelectedPatient(patient)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedPatient && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="patient-detail-modal-title"
          onClick={() => setSelectedPatient(null)}
        >
          <div
            className="modal-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              aria-label="Close patient details"
              onClick={() => setSelectedPatient(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <div className="doctor-modal-body">
              <h2 id="patient-detail-modal-title">
                {selectedPatient.name || 'Patient Details'}
              </h2>
              <div className="doctor-modal-details">
                <p className="doctor-modal-detail-row">
                  <strong>Email:</strong> {selectedPatient.email || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Phone:</strong> {selectedPatient.phone || '—'}
                </p>
                <p className="doctor-modal-detail-row">
                  <strong>Last Appointment:</strong>{' '}
                  {selectedPatient.lastAppointmentDate || '—'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedPatient(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default DoctorPatients;
