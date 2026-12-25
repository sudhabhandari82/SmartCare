import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Info,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  getDoctorAvailability,
  saveDoctorAvailability,
} from '../../services/doctorService';

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const SLOT_DURATIONS = [15, 20, 30, 45, 60];

const INITIAL_PERIOD_FORM = {
  day: '',
  startTime: '09:00',
  endTime: '12:00',
  slotDuration: 30,
};

function toMinutes(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

function validateNewPeriod(period, existingPeriods) {
  if (!period.day) {
    return 'Please select a weekday.';
  }
  if (!period.startTime || !period.endTime) {
    return 'Please specify both start and end times.';
  }
  const start = toMinutes(period.startTime);
  const end = toMinutes(period.endTime);

  if (end <= start) {
    return 'Ending time must be after starting time.';
  }

  const duration = Number(period.slotDuration);
  if (!duration || end - start < duration) {
    return 'The availability window must be at least as long as one slot duration.';
  }

  const overlaps = existingPeriods.some((item) => {
    if (item.day !== period.day) return false;
    const itemStart = toMinutes(item.startTime);
    const itemEnd = toMinutes(item.endTime);
    return start < itemEnd && end > itemStart;
  });

  if (overlaps) {
    return `This time period overlaps with an existing slot on ${period.day}.`;
  }

  return '';
}

function DoctorAvailability() {
  const [periods, setPeriods] = useState([]);
  const [formData, setFormData] = useState(INITIAL_PERIOD_FORM);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusTone, setStatusTone] = useState('info');

  useEffect(() => {
    let isMounted = true;

    async function loadAvailability() {
      setIsLoading(true);
      try {
        const result = await getDoctorAvailability();
        if (!isMounted) return;
        setApiAvailable(result.available);
        setPeriods(result.data);
      } catch (err) {
        if (!isMounted) return;
        setStatusTone('error');
        setStatusMessage(
          err.response?.data?.message || 'Unable to load saved availability.'
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadAvailability();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'slotDuration' ? Number(value) : value,
    }));
    if (formError) setFormError('');
  };

  const handleAddPeriod = (event) => {
    event.preventDefault();
    const validationError = validateNewPeriod(formData, periods);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setPeriods((prev) => [
      ...prev,
      {
        id: `${formData.day}-${formData.startTime}-${formData.endTime}`,
        ...formData,
      },
    ]);
    setFormError('');
    setStatusTone('info');
    setStatusMessage('Availability period added to draft. Click Save Schedule to submit.');
  };

  const handleRemovePeriod = (id) => {
    setPeriods((prev) => prev.filter((item) => item.id !== id));
    setStatusMessage('');
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatusMessage('');
    try {
      const result = await saveDoctorAvailability(periods);
      if (!result.available) {
        setStatusTone('info');
        setStatusMessage(result.message);
      } else {
        setStatusTone('success');
        setStatusMessage('Your availability schedule has been saved.');
      }
    } catch (err) {
      setStatusTone('error');
      setStatusMessage(
        err.response?.data?.message || 'Failed to save availability schedule.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="dashboard-alert dashboard-alert--info" role="note">
        <Info size={18} className="dashboard-alert-icon" aria-hidden="true" />
        <span>
          Updating availability will not silently cancel or modify already
          confirmed appointments.{' '}
          {!apiAvailable &&
            'Backend availability API integration is currently pending.'}
        </span>
      </div>

      {statusMessage && (
        <div
          className={`dashboard-alert dashboard-alert--${statusTone}`}
          role="status"
        >
          {statusTone === 'success' ? (
            <CheckCircle2 size={18} className="dashboard-alert-icon" aria-hidden="true" />
          ) : statusTone === 'error' ? (
            <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
          ) : (
            <Info size={18} className="dashboard-alert-icon" aria-hidden="true" />
          )}
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="availability-layout">
        <section className="panel-card" aria-labelledby="add-period-heading">
          <div className="panel-header">
            <div>
              <h1 id="add-period-heading" className="panel-title">
                Add Availability Period
              </h1>
              <p className="panel-subtitle">
                Configure weekday hours and slot duration
              </p>
            </div>
          </div>

          <form
            className="availability-form"
            onSubmit={handleAddPeriod}
            noValidate
          >
            {formError && (
              <div className="dashboard-alert dashboard-alert--error" role="alert">
                <AlertCircle size={16} className="dashboard-alert-icon" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="avail-day" className="form-label">
                Weekday
              </label>
              <select
                id="avail-day"
                name="day"
                className="form-control"
                value={formData.day}
                onChange={handleChange}
              >
                <option value="">Select weekday</option>
                {WEEKDAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="avail-start" className="form-label">
                  Start Time
                </label>
                <input
                  id="avail-start"
                  name="startTime"
                  type="time"
                  className="form-control"
                  value={formData.startTime}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="avail-end" className="form-label">
                  End Time
                </label>
                <input
                  id="avail-end"
                  name="endTime"
                  type="time"
                  className="form-control"
                  value={formData.endTime}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="avail-duration" className="form-label">
                Slot Duration (minutes)
              </label>
              <select
                id="avail-duration"
                name="slotDuration"
                className="form-control"
                value={formData.slotDuration}
                onChange={handleChange}
              >
                {SLOT_DURATIONS.map((duration) => (
                  <option key={duration} value={duration}>
                    {duration} minutes per appointment
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              <Plus size={16} aria-hidden="true" />
              Add Period
            </button>
          </form>
        </section>

        <section className="panel-card" aria-labelledby="saved-periods-heading">
          <div className="panel-header">
            <div>
              <h2 id="saved-periods-heading" className="panel-title">
                Configured Schedule
              </h2>
              <p className="panel-subtitle">
                Overlapping periods on the same weekday are blocked
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="dashboard-loading" role="status">
              <Loader2 size={20} className="spin-icon" aria-hidden="true" />
              <span>Loading availability...</span>
            </div>
          ) : periods.length === 0 ? (
            <div className="dashboard-empty">
              <span className="dashboard-empty-icon" aria-hidden="true">
                <CalendarClock size={24} />
              </span>
              <h3>No Availability Periods Configured</h3>
              <p>
                Add weekdays and time windows using the form to prepare your
                consultation schedule.
              </p>
            </div>
          ) : (
            <div className="availability-period-list">
              {periods.map((period) => (
                <article key={period.id || period._id} className="availability-period-card">
                  <div>
                    <p className="availability-day-title">{period.day}</p>
                    <p className="availability-time-meta">
                      {period.startTime} – {period.endTime} &middot;{' '}
                      {period.slotDuration} min slots
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm btn-danger-outline"
                    aria-label={`Remove ${period.day} ${period.startTime} to ${period.endTime}`}
                    onClick={() => handleRemovePeriod(period.id || period._id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Remove
                  </button>
                </article>
              ))}
            </div>
          )}

          <div className="availability-save-row">
            <span className="record-item-meta">
              {periods.length} period{periods.length === 1 ? '' : 's'} configured
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isSaving || periods.length === 0}
              onClick={handleSave}
            >
              {isSaving ? (
                <>
                  <Loader2 size={16} className="spin-icon" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} aria-hidden="true" />
                  Save Schedule
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

export default DoctorAvailability;
