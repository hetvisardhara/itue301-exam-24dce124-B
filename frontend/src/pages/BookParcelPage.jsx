import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    fetch(`${API}/hubs`)
      .then((res) => res.json())
      .then((data) => setHubs(data.hubs.filter((h) => h.isOperational)))
      .catch(() => setMessage('Could not load hubs'));
  }, []);

  // Derived during render, not stored in state
  const weight = Number(weightKg);
  const base = 50 + 20 * weight;
  const estimate = weight > 0 ? Math.round(serviceType === 'express' ? base * 1.5 : base) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setTrackingId('');
    try {
      const res = await fetch(`${API}/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: weight, serviceType }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.errors ? data.errors.join(', ') : data.message);
        return;
      }
      setTrackingId(data.parcel.trackingId);
    } catch {
      setMessage('Could not reach the server');
    }
  };

  return (
    <div>
      <h2>Book a Parcel</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)}>
            <option value="">Select origin hub</option>
            {hubs.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name} ({h.city})
              </option>
            ))}
          </select>
        </div>
        <div>
          <input placeholder="Destination city" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} />
        </div>
        <div>
          <input type="number" step="0.1" placeholder="Weight (kg)" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
        </div>
        <div>
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">standard</option>
            <option value="express">express</option>
          </select>
        </div>
        <p>Estimated charge: ₹{estimate}</p>
        <button type="submit">Book Parcel</button>
      </form>
      {trackingId && <p style={{ color: 'green' }}>Booked! Tracking ID: {trackingId}</p>}
      {message && <p style={{ color: 'red' }}>{message}</p>}
    </div>
  );
}
