const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <strong>#{appointmentNo}</strong>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {visitType === 'video' && (
            <span
              style={{
                background: '#e0f2fe',
                color: '#0369a1',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              VIDEO
            </span>
          )}
          <span
            style={{
              background: badgeColor,
              color: '#fff',
              padding: '3px 10px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <p style={{ margin: '4px 0' }}>
        <b>Doctor:</b> {doctorName}
      </p>
      <p style={{ margin: '4px 0' }}>
        <b>Date:</b> {formatDate(date)} | <b>Slot:</b> {timeSlot}
      </p>
      <p style={{ margin: '4px 0' }}>
        <b>Visit Type:</b> {visitType} | <b>Fee:</b> ₹{fee}
      </p>

      {status === 'booked' && (
        <button
          type="button"
          className="btn-danger"
          style={{ marginTop: '8px' }}
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
