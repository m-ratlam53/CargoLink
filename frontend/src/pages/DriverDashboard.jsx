import React, { useEffect, useRef, useState } from 'react';
import {
  acceptBooking,
  getAvailableBookings,
  getDriverProfile,
  getMyAllBookings,
  setAvailability,
  updateBookingStatus
} from '../services/driverService';
import Alert from '../components/Alert';
import RouteSummary from '../components/RouteSummary';
import StatusBadge from '../components/StatusBadge';
import usePolling from '../hooks/usePolling';
import { errorMessage, formatBookingRef, formatPrice, goodsLabel, vehicleLabel } from '../utils/cargoDisplay';

const ACTIVE = ['DRIVER_ASSIGNED', 'IN_TRANSIT'];

/** One entry per load: bookings in a shared group are accepted together. */
function groupLoads(bookings) {
  const loads = new Map();
  bookings.forEach((b) => {
    const key = b.sharedGroupId || `booking-${b.id}`;
    loads.set(key, [...(loads.get(key) || []), b]);
  });
  return [...loads.entries()].map(([key, items]) => ({
    key,
    items,
    weight: items.reduce((sum, b) => sum + b.weightKg, 0),
    price: items.reduce((sum, b) => sum + b.price, 0)
  }));
}

const Stat = ({ label, value }) => (
  <div className="card p-5">
    <p className="eyebrow">{label}</p>
    <p className="mt-1 text-2xl font-bold text-navy dark:text-white">{value}</p>
  </div>
);

const DriverDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [available, setAvailable] = useState([]);
  const [mine, setMine] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busy, setBusy] = useState(null); // key of the action in progress
  const [locationOff, setLocationOff] = useState(false);
  const location = useRef(null);

  const refresh = usePolling(async () => {
    try {
      const [p, open, all] = await Promise.all([
        getDriverProfile(),
        getAvailableBookings(location.current?.latitude, location.current?.longitude),
        getMyAllBookings()
      ]);
      setProfile(p);
      setAvailable(open);
      setMine(all);
      setLoaded(true);
      setLoadError(null);
    } catch (err) {
      setLoadError(errorMessage(err, 'Failed to load driver data'));
    }
  }, 10000);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationOff(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        location.current = coords;
        refresh();
      },
      () => setLocationOff(true),
      { timeout: 10000 }
    );
  }, [refresh]);

  const act = async (key, action, fallback) => {
    setBusy(key);
    setActionError(null);
    try {
      await action();
    } catch (err) {
      setActionError(errorMessage(err, fallback));
    }
    await refresh(); // also after a failure: someone else may have taken the load
    setBusy(null);
  };

  const active = mine.filter((b) => ACTIVE.includes(b.status));
  const delivered = mine.filter((b) => b.status === 'DELIVERED');
  const earnings = (list) => list.reduce((sum, b) => sum + (b.driverEarning ?? b.price * 0.9), 0);
  const today = new Date().toDateString();
  const deliveredToday = delivered.filter((b) => new Date(b.updatedAt || b.createdAt).toDateString() === today);
  const loads = groupLoads(available);
  const online = profile?.available;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="title">Driver dashboard</h1>
          {profile && (
            <p className="muted mt-1">
              {vehicleLabel(profile.vehicleType)}, carries up to {profile.capacityKg} kg
            </p>
          )}
        </div>
        {profile && (
          <button
            type="button"
            role="switch"
            aria-checked={online}
            disabled={busy !== null}
            onClick={() => act('availability', () => setAvailability(!online), 'Failed to update availability')}
            className="btn-secondary"
          >
            <span className={`relative h-5 w-9 rounded-full transition-colors ${online ? 'bg-emerald-600' : 'bg-stone-400'}`} aria-hidden>
              <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${online ? 'translate-x-4' : ''}`} />
            </span>
            {online ? 'Available for loads' : 'Not available'}
          </button>
        )}
      </div>

      <Alert>{actionError || loadError}</Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Earned today" value={formatPrice(earnings(deliveredToday))} />
        <Stat label="Earned in total" value={formatPrice(earnings(delivered))} />
        <Stat label="Active deliveries" value={active.length} />
      </div>

      {!loaded && !loadError && <div className="skeleton h-64" aria-label="Loading" />}

      {loaded && (
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <section className="space-y-4">
            <h2 className="heading text-lg">Your deliveries</h2>
            {active.length === 0 && <div className="empty">Nothing in progress. Accept a load to get started.</div>}
            {active.map((b) => {
              const next = b.status === 'DRIVER_ASSIGNED' ? 'IN_TRANSIT' : 'DELIVERED';
              return (
                <article key={b.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="heading">{formatBookingRef(b.id)}</h3>
                      <p className="muted">
                        {goodsLabel(b.goodsType)}, {b.weightKg} kg
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="my-4">
                    <RouteSummary pickup={b.pickupAddress} drop={b.dropAddress} />
                  </div>
                  <p className="muted">
                    {b.customerName}
                    {b.customerPhone && (
                      <>
                        {', '}
                        <a href={`tel:${b.customerPhone}`} className="link">
                          {b.customerPhone}
                        </a>
                      </>
                    )}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-4 border-t border-stone-100 pt-4 dark:border-stone-800">
                    <p className="text-lg font-bold text-navy dark:text-white">{formatPrice(b.price)}</p>
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => act(b.id, () => updateBookingStatus(b.id, next), 'Failed to update status')}
                      className="btn-primary"
                    >
                      {busy === b.id ? 'Updating…' : next === 'IN_TRANSIT' ? 'Start trip' : 'Mark delivered'}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="space-y-4">
            <h2 className="heading text-lg">Available loads</h2>
            {online && locationOff && <p className="muted">Allow location access to see how far each pickup is.</p>}
            {!online && <div className="empty">You&apos;re not available, so new loads are hidden.</div>}
            {online && loads.length === 0 && <div className="empty">No loads fit your vehicle right now. This list updates by itself.</div>}
            {loads.map(({ key, items, weight, price }) => (
              <article key={key} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="heading">
                      {items.length > 1 ? `Shared load, ${items.length} bookings` : formatBookingRef(items[0].id)}
                    </h3>
                    <p className="muted">
                      {items.length === 1 && `${goodsLabel(items[0].goodsType)}, `}
                      {Number(weight.toFixed(2))} kg
                      {items[0].distanceToPickupKm != null && `, pickup ${items[0].distanceToPickupKm.toFixed(1)} km away`}
                    </p>
                  </div>
                  <p className="text-lg font-bold text-navy dark:text-white">{formatPrice(price)}</p>
                </div>
                <div className="my-4 space-y-4 divide-y divide-stone-100 dark:divide-stone-800">
                  {items.map((b) => (
                    <div key={b.id} className="pt-4 first:pt-0">
                      {items.length > 1 && (
                        <p className="muted mb-2">
                          {formatBookingRef(b.id)}: {goodsLabel(b.goodsType)}, {b.weightKg} kg
                        </p>
                      )}
                      <RouteSummary pickup={b.pickupAddress} drop={b.dropAddress} clamp />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => act(key, () => acceptBooking(items[0].id), 'Failed to accept booking')}
                  className="btn-primary w-full"
                >
                  {busy === key ? 'Accepting…' : items.length > 1 ? 'Accept all' : 'Accept load'}
                </button>
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;
