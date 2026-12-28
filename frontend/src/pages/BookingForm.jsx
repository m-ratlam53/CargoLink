import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import MapPicker from '../components/MapPicker';
import { createBooking, estimateBooking } from '../services/bookingService';
import { formatCoords, reverseGeocode } from '../utils/geocoding';
import { GOODS_LABELS, errorMessage, formatPrice, vehicleLabel } from '../utils/cargoDisplay';

const BookingForm = () => {
  const [places, setPlaces] = useState({ pickup: null, drop: null });
  const [goodsType, setGoodsType] = useState('ELECTRONICS');
  const [weightKg, setWeightKg] = useState('');
  const [bookingType, setBookingType] = useState('FULL');
  // The quote remembers which details it was made for, so an outdated one is never shown
  const [quote, setQuote] = useState({ key: null, data: null, error: null });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const navigate = useNavigate();

  const { pickup, drop } = places;
  const weight = Number(weightKg);
  const ready = Boolean(pickup && drop && weight > 0);
  const quoteKey = ready ? [pickup.lat, pickup.lng, drop.lat, drop.lng, weight, bookingType].join('|') : null;
  const current = quoteKey && quote.key === quoteKey ? quote : null;
  const estimate = current?.data;

  const payload = () => ({
    pickupLat: pickup.lat,
    pickupLng: pickup.lng,
    pickupAddress: pickup.address,
    dropLat: drop.lat,
    dropLng: drop.lng,
    dropAddress: drop.address,
    goodsType,
    weightKg: weight,
    bookingType
  });

  // Suggest the current location as pickup, unless the user has already picked one
  useEffect(() => {
    if (!navigator.geolocation) return undefined;
    let active = true;
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const { latitude: lat, longitude: lng } = coords;
        if (!active) return;
        // Place the pin at once; the address lookup can be slow
        const suggested = { lat, lng, address: formatCoords(lat, lng) };
        setPlaces((prev) => (prev.pickup ? prev : { ...prev, pickup: suggested }));
        const address = await reverseGeocode(lat, lng);
        if (active) setPlaces((prev) => (prev.pickup === suggested ? { ...prev, pickup: { ...suggested, address } } : prev));
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000 }
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!quoteKey) return undefined;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const data = await estimateBooking(payload());
        if (active) setQuote({ key: quoteKey, data, error: null });
      } catch (err) {
        if (active) setQuote({ key: quoteKey, data: null, error: errorMessage(err, 'Could not calculate a price') });
      }
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!estimate || submittingRef.current) return;
    submittingRef.current = true; // blocks a second click before the button re-renders
    setSubmitting(true);
    setError(null);
    try {
      const booking = await createBooking(payload());
      navigate('/my-bookings', { state: { createdId: booking.id } });
    } catch (err) {
      setError(errorMessage(err, 'Failed to create booking'));
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  let hint = null;
  if (!pickup || !drop) hint = 'Choose a pickup and drop-off to see the price.';
  else if (!(weight > 0)) hint = 'Enter the weight to see the price.';
  else if (!current) hint = 'Calculating price…';

  return (
    <form onSubmit={handleSubmit}>
      <h1 className="title">New booking</h1>
      <p className="muted mt-1">Set the route and load. You&apos;ll see the full price before you confirm.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-5 lg:items-start">
        <section className="card p-4 sm:p-6 lg:col-span-3" aria-label="Route">
          <MapPicker value={places} onChange={setPlaces} />
        </section>

        <div className="space-y-6 lg:sticky lg:top-8 lg:col-span-2">
          <section className="card space-y-5 p-4 sm:p-6" aria-label="Load">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="goodsType" className="label">
                  Goods
                </label>
                <select id="goodsType" value={goodsType} onChange={(e) => setGoodsType(e.target.value)} className="input">
                  {Object.entries(GOODS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="weightKg" className="label">
                  Weight (kg)
                </label>
                <input
                  id="weightKg"
                  type="number"
                  inputMode="decimal"
                  min="0.1"
                  max="10000"
                  step="any"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="e.g. 12.5"
                  className="input"
                  required
                />
              </div>
            </div>

            <fieldset>
              <legend className="label">Booking type</legend>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['FULL', 'Full vehicle', 'Only your goods on board.'],
                  ['SHARED', 'Shared, 20% off', 'May travel with other loads on your route.']
                ].map(([value, label, desc]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={bookingType === value}
                    onClick={() => setBookingType(value)}
                    className="choice"
                  >
                    <span className="heading block text-sm">{label}</span>
                    <span className="muted mt-1 block">{desc}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </section>

          <section className="card p-4 sm:p-6" aria-label="Price" aria-live="polite">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Total price</p>
                <p className="mt-1 text-3xl font-bold text-navy dark:text-white">{estimate ? formatPrice(estimate.price) : '—'}</p>
              </div>
              {estimate && (
                <p className="muted text-right">
                  {estimate.distanceKm.toFixed(1)} km
                  <br />
                  {vehicleLabel(estimate.vehicleType)}
                </p>
              )}
            </div>
            {hint && <p className="muted mt-3">{hint}</p>}
            <Alert className="mt-4">{error || current?.error}</Alert>
            <button type="submit" disabled={!estimate || submitting} className="btn-primary mt-5 w-full">
              {submitting ? 'Booking…' : 'Confirm booking'}
            </button>
          </section>
        </div>
      </div>
    </form>
  );
};

export default BookingForm;
