const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  return (
    <div style={{ border: '1px solid #ccc', padding: 12, margin: '10px 0' }}>
      <h3>
        {trackingId}{' '}
        {serviceType === 'express' && (
          <span style={{ background: 'red', color: 'white', padding: '2px 6px', fontSize: 12 }}>
            EXPRESS
          </span>
        )}
      </h3>
      <p>Destination: {destinationCity}</p>
      <p>Weight: {weightKg} kg</p>
      <p>Charge: ₹{charge}</p>
      <p>
        Status:{' '}
        <span
          style={{
            background: STATUS_COLORS[status],
            color: 'white',
            padding: '2px 10px',
            borderRadius: 12,
          }}
        >
          {status}
        </span>
      </p>
      {status === 'booked' && <button onClick={() => onCancel(trackingId)}>Cancel</button>}
    </div>
  );
}
