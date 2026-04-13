import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyBookings } from '../services/bookingService';
import BookingCard from '../components/BookingCard';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMyBookings();
        // Ensure frontend sorting by newest first as a fallback
        const sortedData = Array.isArray(data) ? [...data].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)) : [];
        setBookings(sortedData);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };

    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy">Shipments</h1>
          <p className="mt-1 text-sm text-stone-500">View and track your active movements in real time.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/book"
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
          >
            + New shipment
          </Link>
        </div>
      </div>

      {loading && <p className="text-sm text-stone-500">Loading shipments…</p>}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}
      {!loading && bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 py-16 text-center text-sm text-stone-500">
          No shipments yet.{' '}
          <Link to="/book" className="font-semibold text-brand hover:underline">
            Create a booking
          </Link>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {bookings.map((b) => (
          <BookingCard key={b.id} booking={b} onClick={() => navigate(`/track/${b.id}`)} />
        ))}
      </div>
    </div>
  );
};

export default MyBookings;
