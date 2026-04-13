import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MapPicker from '../components/MapPicker';
import { createBooking, estimateBooking } from '../services/bookingService';
import { reverseGeocode } from '../utils/geocoding';
import { vehicleLabel } from '../utils/cargoDisplay';

const goodsOptions = [
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'FURNITURE', label: 'Furniture / Industrial' },
  { value: 'FOOD', label: 'Food & perishables' },
  { value: 'DOCUMENTS', label: 'Documents' },
  { value: 'OTHER', label: 'Other' }
];

const BookingForm = () => {
  const [mapSelection, setMapSelection] = useState({ pickup: null, drop: null });
  const [goodsType, setGoodsType] = useState('ELECTRONICS');
  const [weightKg, setWeightKg] = useState('');
  const [bookingType, setBookingType] = useState('FULL');
  const [error, setError] = useState(null);
  const [estimateInfo, setEstimateInfo] = useState(null);
  const [isEstimating, setIsEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (mapSelection?.pickup) return;
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const address = await reverseGeocode(lat, lng);
        setMapSelection((prev) => ({
          ...prev,
          pickup: { lat, lng, address }
        }));
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000 }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const pickup = mapSelection?.pickup;
    const drop = mapSelection?.drop;
    const weightNumber = Number(weightKg);

    const canEstimate =
      !!pickup &&
      !!drop &&
      !!weightKg &&
      !Number.isNaN(weightNumber) &&
      weightNumber > 0 &&
      (bookingType === 'FULL' || bookingType === 'SHARED');

    if (!canEstimate) {
      setEstimateInfo(null);
      setEstimateError(null);
      setIsEstimating(false);
      return;
    }

    const timeout = setTimeout(async () => {
      setIsEstimating(true);
      setEstimateError(null);
      try {
        const payload = {
          pickupLat: pickup.lat,
          pickupLng: pickup.lng,
          pickupAddress: pickup.address,
          dropLat: drop.lat,
          dropLng: drop.lng,
          dropAddress: drop.address,
          goodsType,
          weightKg: weightNumber,
          bookingType
        };

        const estimated = await estimateBooking(payload);
        setEstimateInfo({
          price: estimated.price,
          distanceKm: estimated.distanceKm,
          vehicleType: estimated.vehicleType
        });
      } catch (err) {
        setEstimateInfo(null);
        setEstimateError(err.response?.data?.message || 'Failed to estimate price');
      } finally {
        setIsEstimating(false);
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [mapSelection, goodsType, weightKg, bookingType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!mapSelection.pickup || !mapSelection.drop) {
      setError('Please select pickup and drop locations on the map.');
      return;
    }
    const weightNumber = Number(weightKg);
    if (Number.isNaN(weightNumber) || weightNumber <= 0) {
      setError('Please enter a valid weight (kg).');
      return;
    }
    if (!estimateInfo) {
      setError('Please wait for price estimation before confirming.');
      return;
    }

    try {
      const payload = {
        pickupLat: mapSelection.pickup.lat,
        pickupLng: mapSelection.pickup.lng,
        pickupAddress: mapSelection.pickup.address,
        dropLat: mapSelection.drop.lat,
        dropLng: mapSelection.drop.lng,
        dropAddress: mapSelection.drop.address,
        goodsType,
        weightKg: Number(weightKg),
        bookingType
      };
      await createBooking(payload);
      setTimeout(() => navigate('/my-bookings'), 300);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking');
    }
  };

  const vLabel = estimateInfo ? vehicleLabel(estimateInfo.vehicleType) : '—';

  return (
    <div className="pb-36">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-navy">Create a booking</h1>
        <p className="mt-1 text-sm text-stone-500">Define your logistics parameters for an instant quote.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
        )}
        {estimateError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{estimateError}</div>
        )}

        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-card">
            <div className="relative z-0 min-h-[min(520px,70vh)]">
              <MapPicker
                value={mapSelection}
                onChange={setMapSelection}
                hideBottomSummary
                mapClassName="h-[min(520px,70vh)] w-full rounded-b-2xl rounded-t-none"
              />
            </div>
            {(!mapSelection.pickup || !mapSelection.drop) && (
              <div className="pointer-events-none absolute left-1/2 top-[55%] z-[400] w-[90%] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-stone-200 bg-white/95 p-5 text-center shadow-stitch">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg text-white">
                  📍
                </div>
                <p className="text-sm font-semibold text-navy">Pick pickup and drop on the map</p>
                <p className="mt-1 text-xs text-stone-500">Use pin mode, search, or click the map to place markers.</p>
              </div>
            )}
          </div>

          <div className="space-y-5 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-card">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Pickup address</label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">📍</span>
                <input
                  readOnly
                  value={mapSelection.pickup?.address || ''}
                  placeholder="Set via map or search (left)"
                  className="w-full cursor-default rounded-xl border border-stone-200 bg-surface-input py-3 pl-10 pr-3 text-sm text-navy placeholder:text-stone-400"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Drop address</label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">🏁</span>
                <input
                  readOnly
                  value={mapSelection.drop?.address || ''}
                  placeholder="Set via map or search (left)"
                  className="w-full cursor-default rounded-xl border border-stone-200 bg-surface-input py-3 pl-10 pr-3 text-sm text-navy placeholder:text-stone-400"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Goods type</label>
              <select
                value={goodsType}
                onChange={(e) => setGoodsType(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-3 text-sm font-medium text-navy"
              >
                {goodsOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Weight (kg)</label>
              <div className="relative mt-1.5">
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-3 pr-12 text-sm font-medium"
                  required
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-400">
                  kg
                </span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Booking type</label>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setBookingType('FULL')}
                  className={`rounded-2xl border-2 p-4 text-left transition-colors ${
                    bookingType === 'FULL'
                      ? 'border-brand bg-orange-50/80 shadow-sm'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        bookingType === 'FULL' ? 'border-brand bg-brand' : 'border-stone-300'
                      }`}
                    >
                      {bookingType === 'FULL' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <span className="text-sm font-bold text-navy">Full Truckload (FTL)</span>
                  </div>
                  <p className="mt-2 text-xs text-stone-500">Dedicated vehicle for maximum speed and security.</p>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingType('SHARED')}
                  className={`rounded-2xl border-2 p-4 text-left transition-colors ${
                    bookingType === 'SHARED'
                      ? 'border-brand bg-orange-50/80 shadow-sm'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        bookingType === 'SHARED' ? 'border-brand bg-brand' : 'border-stone-300'
                      }`}
                    >
                      {bookingType === 'SHARED' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <span className="text-sm font-bold text-navy">Shared (LTL)</span>
                  </div>
                  <p className="mt-2 text-xs text-stone-500">Pay only for the space you use. Best for cost-efficiency.</p>
                </button>
              </div>
            </div>

            {isEstimating && (
              <p className="text-sm text-stone-500">Calculating your quote…</p>
            )}
          </div>
        </div>

        <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 lg:left-[220px] xl:left-60">
          <div className="pointer-events-auto border-t border-stone-200 bg-white/95 px-4 py-4 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur-md lg:px-10">
            <div className="mx-auto flex max-w-6xl flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Distance</p>
                  <p className="text-lg font-semibold text-navy">
                    {estimateInfo ? `${estimateInfo.distanceKm.toFixed(1)} km` : '—'}
                  </p>
                </div>
                <div className="hidden h-10 w-px bg-stone-200 sm:block" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Recommended vehicle</p>
                  <p className="text-lg font-semibold text-navy">
                    <span className="mr-2 inline-block text-brand">🚛</span>
                    {vLabel}
                  </p>
                </div>
                <div className="hidden h-10 w-px bg-stone-200 sm:block" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Estimated price</p>
                  <p className="text-lg font-semibold text-navy">
                    {estimateInfo ? `₹ ${estimateInfo.price}` : '—'}
                  </p>
                </div>
              </div>
              <button
                type="submit"
                disabled={!estimateInfo || isEstimating}
                className={`rounded-xl px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors ${
                  !estimateInfo || isEstimating ? 'cursor-not-allowed bg-stone-300' : 'bg-brand hover:bg-brand-dark'
                }`}
              >
                Confirm booking →
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
