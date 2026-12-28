import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Alert from '../components/Alert';
import BookingCard from '../components/BookingCard';
import usePolling from '../hooks/usePolling';
import { getMyBookings } from '../services/bookingService';
import { errorMessage, formatBookingRef } from '../utils/cargoDisplay';

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'active', label: 'Active', test: (b) => b.status !== 'DELIVERED' },
  { id: 'delivered', label: 'Delivered', test: (b) => b.status === 'DELIVERED' }
];

const MyBookings = () => {
  const { state } = useLocation();
  const [bookings, setBookings] = useState(null); // null until first loaded
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  usePolling(async () => {
    try {
      setBookings(await getMyBookings());
      setError(null);
    } catch (err) {
      setError(errorMessage(err, 'Failed to load bookings'));
    }
  }, 8000);

  const shown = bookings?.filter(FILTERS.find((f) => f.id === filter).test);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="title">Shipments</h1>
          <p className="muted mt-1">Select a shipment to track it.</p>
        </div>
        <Link to="/book" className="btn-primary">
          New booking
        </Link>
      </div>

      {state?.createdId && (
        <Alert tone="success">Booking {formatBookingRef(state.createdId)} confirmed. We&apos;ll show the driver here once one accepts.</Alert>
      )}
      <Alert>{error}</Alert>

      {!bookings && !error && (
        <div className="grid gap-4 md:grid-cols-2" aria-label="Loading shipments">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-56" />
          ))}
        </div>
      )}

      {bookings?.length === 0 && (
        <div className="empty">
          <p>You haven&apos;t booked anything yet.</p>
          <Link to="/book" className="link mt-2 inline-block">
            Create your first booking
          </Link>
        </div>
      )}

      {bookings?.length > 0 && (
        <>
          <div className="tabs" role="group" aria-label="Filter shipments">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" className="tab" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label} ({bookings.filter(f.test).length})
              </button>
            ))}
          </div>
          {shown.length === 0 && <div className="empty">No {filter} shipments.</div>}
          <div className="grid gap-4 md:grid-cols-2">
            {shown.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MyBookings;
