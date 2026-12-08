import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API = import.meta.env.VITE_API_URL;
const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error('Request failed');
        const data = await res.json();
        setParcels(data.parcels);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    try {
      const res = await fetch(`${API}/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message);
        return;
      }
      // Update only this parcel in state, no re-fetch
      setParcels((prev) =>
        prev.map((p) => (p._id === parcel._id ? { ...p, status: data.parcel.status } : p))
      );
    } catch {
      alert('Could not cancel the parcel');
    }
  };

  // Derived at render time; full array stays in state
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return <p>Loading your parcels...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <h2>My Parcels</h2>
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        {FILTERS.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>
      {visible.length === 0 && <p>No parcels to show.</p>}
      {visible.map((p) => (
        <ParcelCard
          key={p._id}
          trackingId={p.trackingId}
          destinationCity={p.destinationCity}
          weightKg={p.weightKg}
          serviceType={p.serviceType}
          status={p.status}
          charge={p.charge}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}
