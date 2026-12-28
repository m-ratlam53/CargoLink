import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import RouteSummary from '../components/RouteSummary';
import StatusBadge from '../components/StatusBadge';
import StatusTimeline from '../components/StatusTimeline';
import TrackingRouteMap from '../components/TrackingRouteMap';
import usePolling from '../hooks/usePolling';
import { trackBooking } from '../services/bookingService';
import { errorMessage, formatBookingRef, formatPrice, goodsLabel, initials, vehicleLabel } from '../utils/cargoDisplay';

const Shipment = ({ id }) => {
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(null);
  const [receiptError, setReceiptError] = useState(null);
  const delivered = booking?.status === 'DELIVERED';

  usePolling(
    async () => {
      try {
        setBooking(await trackBooking(id));
        setError(null);
      } catch (err) {
        setError(errorMessage(err, 'Failed to load booking'));
      }
    },
    8000,
    !delivered
  );

  const handleReceipt = async () => {
    setReceiptError(null);
    try {
      const { downloadReceipt } = await import('../utils/receipt'); // PDF library is large
      downloadReceipt(booking);
    } catch (e) {
      setReceiptError('Could not create the PDF. Please try again.');
    }
  };

  if (!booking) {
    return error ? <Alert>{error}</Alert> : <div className="skeleton h-96" aria-label="Loading shipment" />;
  }

  const ref = formatBookingRef(booking.id);
  const shared = booking.bookingType === 'SHARED';
  const problemMail = `mailto:support@cargolink.local?subject=${encodeURIComponent(`Issue with shipment ${ref}`)}&body=${encodeURIComponent(
    `Booking: ${ref}\n${window.location.href}\n\nDescribe the issue:\n`
  )}`;

  const details = [
    ['Goods', goodsLabel(booking.goodsType)],
    ['Weight', `${booking.weightKg} kg`],
    ['Distance', `${booking.distanceKm.toFixed(1)} km`],
    ['Vehicle', vehicleLabel(booking.vehicleType)],
    ['Booking type', shared ? 'Shared' : 'Full vehicle'],
    ...(shared && booking.sharedGroupId ? [['Shared group', booking.sharedGroupId]] : [])
  ];

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="title">Shipment {ref}</h1>
        <StatusBadge status={booking.status} />
      </div>
      <Alert>{error}</Alert>

      <StatusTimeline status={booking.status} shared={shared} createdAt={booking.createdAt} updatedAt={booking.updatedAt} />

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <section className="card overflow-hidden lg:col-span-2" aria-label="Route">
          <TrackingRouteMap
            pickupLat={booking.pickupLat}
            pickupLng={booking.pickupLng}
            dropLat={booking.dropLat}
            dropLng={booking.dropLng}
          />
          <div className="p-5 sm:p-6">
            <RouteSummary pickup={booking.pickupAddress} drop={booking.dropAddress} />
          </div>
        </section>

        <div className="space-y-6">
          <section className="card p-5" aria-label="Driver">
            <p className="eyebrow">Driver</p>
            {booking.driverName ? (
              <>
                <div className="mt-3 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-teal font-bold text-white">
                    {initials(booking.driverName)}
                  </span>
                  <div>
                    <p className="heading">{booking.driverName}</p>
                    <p className="muted">{booking.driverPhone || 'No phone number on file'}</p>
                  </div>
                </div>
                {booking.driverPhone && !delivered && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <a href={`tel:${booking.driverPhone}`} className="btn-primary">
                      Call
                    </a>
                    <a href={`sms:${booking.driverPhone}`} className="btn-secondary">
                      Message
                    </a>
                  </div>
                )}
              </>
            ) : (
              <p className="muted mt-2">Waiting for a driver to accept. This page updates by itself.</p>
            )}
          </section>

          <section className="card p-5" aria-label="Details">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow">Total price</p>
              <p className="text-xl font-bold text-navy dark:text-white">{formatPrice(booking.price)}</p>
            </div>
            <dl className="mt-4 space-y-2 border-t border-stone-100 pt-4 text-sm dark:border-stone-800">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-stone-500 dark:text-stone-400">{k}</dt>
                  <dd className="text-right font-medium text-navy dark:text-stone-200">{v}</dd>
                </div>
              ))}
            </dl>
            <button type="button" className="btn-secondary mt-5 w-full" onClick={handleReceipt} disabled={!delivered}>
              Download e-way bill
            </button>
            {!delivered && <p className="muted mt-2 text-center">Available after delivery.</p>}
            <Alert className="mt-3">{receiptError}</Alert>
            <a href={problemMail} className="link mt-4 block text-center text-sm">
              Report a problem
            </a>
          </section>
        </div>
      </div>
    </>
  );
};

const Tracking = () => {
  const { id } = useParams();
  return (
    <div className="space-y-6">
      <Link to="/my-bookings" className="link inline-block text-sm">
        ← All shipments
      </Link>
      {/* The key starts fresh when switching between shipments */}
      <Shipment key={id} id={id} />
    </div>
  );
};

export default Tracking;
