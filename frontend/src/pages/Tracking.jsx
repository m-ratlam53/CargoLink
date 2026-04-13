import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { trackBooking } from '../services/bookingService';
import StatusTimeline from '../components/StatusTimeline';
import TrackingRouteMap from '../components/TrackingRouteMap';
import { vehicleLabel, statusBadgeClass, statusLabel, formatBookingRef } from '../utils/cargoDisplay';
import { IconChevronRight } from '../components/Icons';
import { jsPDF } from 'jspdf';

const Tracking = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await trackBooking(id);
        setBooking(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load booking');
      }
    };
    load();
  }, [id]);

  const showMessage = (msg) => {
    setActionMessage(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setActionMessage(null), 4000);
  };

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
    );
  }

  if (!booking) {
    return <div className="py-12 text-center text-sm text-stone-500">Loading shipment…</div>;
  }

  const isShared = booking.bookingType === 'SHARED';
  const ref = formatBookingRef(booking.id);
  const badge = statusBadgeClass(booking.status);
  const trackingUrl = `${window.location.origin}/track/${booking.id}`;
  const driverDigits = booking.driverPhone ? booking.driverPhone.replace(/\D/g, '') : '';
  const smsHref = driverDigits ? `sms:${driverDigits}` : null;

  const downloadEWayBill = () => {
    if (booking.status !== 'DELIVERED') {
      showMessage('E-way bill is only available after delivery is completed.');
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Set header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(15, 23, 42); // Navy
    doc.text('CARGOLINK', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate
    doc.text('Next-Generation Logistics Solutions', pageWidth / 2, 26, { align: 'center' });

    doc.setDrawColor(226, 232, 240); // Border
    doc.line(20, 35, pageWidth - 20, 35);

    // Bill Header
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text('E-WAY BILL / DELIVERY RECEIPT', 20, 48);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Reference: #${ref}`, 20, 56);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 62);
    doc.text(`Status: ${booking.status}`, 20, 68);

    // Shipment Details Box
    doc.setFillColor(248, 250, 252); // Light background
    doc.roundedRect(20, 75, pageWidth - 40, 45, 3, 3, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.text('SHIPMENT DETAILS', 25, 85);
    doc.setFont('helvetica', 'normal');
    doc.text(`- Goods Type: ${booking.goodsType}`, 25, 92);
    doc.text(`- Weight: ${booking.weightKg} kg`, 25, 98);
    doc.text(`- Distance: ${booking.distanceKm.toFixed(2)} km`, 25, 104);
    doc.text(`- Vehicle: ${vehicleLabel(booking.vehicleType)}`, 25, 110);
    doc.text(`- Booking: ${booking.bookingType}`, 25, 116);

    // Locations
    doc.setFont('helvetica', 'bold');
    doc.text('LOCATIONS', 20, 132);
    doc.setFont('helvetica', 'normal');
    doc.text('PICKUP:', 20, 140);
    doc.setFontSize(9);
    doc.text(doc.splitTextToSize(booking.pickupAddress, pageWidth - 60), 40, 140);
    
    doc.setFontSize(10);
    doc.text('DROP-OFF:', 20, 150);
    doc.setFontSize(9);
    doc.text(doc.splitTextToSize(booking.dropAddress, pageWidth - 60), 40, 150);

    // Parties
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('PARTIES & PAYMENT', 20, 168);
    doc.setFont('helvetica', 'normal');
    doc.text(`- Customer: ${booking.customerName}`, 20, 176);
    doc.text(`- Driver: ${booking.driverName || 'N/A'}`, 20, 182);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(249, 115, 22); // Orange
    doc.text(`TOTAL PAID: ₹ ${booking.price}`, 20, 192);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('This is an electronically generated document. No signature required.', pageWidth / 2, 270, { align: 'center' });
    doc.text('© 2026 CargoLink. All rights reserved.', pageWidth / 2, 275, { align: 'center' });

    doc.save(`EWayBill_${ref}.pdf`);
    showMessage('E-way bill PDF generated and downloaded.');
  };

  return (
    <div className="space-y-6">
      <Link to="/my-bookings" className="inline-flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-brand">
        <span aria-hidden>←</span> Back to shipments
      </Link>

      {actionMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">
          {actionMessage}
        </div>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy">Shipment #{ref}</h1>
          <p className="mt-1 text-sm text-stone-500">Live status and route details</p>
        </div>
      </div>

      <StatusTimeline status={booking.status} createdAt={booking.createdAt} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card">
            <TrackingRouteMap
              pickupLat={booking.pickupLat}
              pickupLng={booking.pickupLng}
              dropLat={booking.dropLat}
              dropLng={booking.dropLng}
            />
            <div className="grid gap-4 border-t border-stone-100 p-6 md:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Pickup</p>
                <p className="mt-2 flex gap-2 break-words text-sm font-medium text-navy [overflow-wrap:anywhere]">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full border-2 border-brand" aria-hidden />
                  {booking.pickupAddress}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Drop-off</p>
                <p className="mt-2 flex gap-2 break-words text-sm font-medium text-navy [overflow-wrap:anywhere]">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full border-2 border-sky-500" aria-hidden />
                  {booking.dropAddress}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-sky-50/50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Vehicle type</p>
              <p className="mt-2 text-sm font-semibold text-navy">
                <span className="mr-1 text-brand">🚛</span>
                {vehicleLabel(booking.vehicleType)}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-sky-50/50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Total amount</p>
              <p className="mt-2 text-lg font-bold text-navy">₹ {booking.price}</p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-sky-50/50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Current status</p>
              <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${badge}`}>
                {statusLabel(booking.status)}
              </span>
            </div>
          </div>

          {isShared && booking.sharedGroupId && (
            <p className="text-xs text-stone-500">
              Shared group ID: <span className="font-mono">{booking.sharedGroupId}</span>
            </p>
          )}
        </div>

        <div className="space-y-4">
          {booking.driverName && (
            <div className="rounded-2xl bg-brand-dark p-5 text-white shadow-stitch">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">Assigned professional</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-lg font-bold">
                  {booking.driverName.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold">{booking.driverName}</p>
                  <p className="text-xs text-amber-200">★ 4.9 · trusted partner</p>
                </div>
              </div>
              {booking.driverPhone && (
                <a
                  href={`tel:${booking.driverPhone}`}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-semibold text-brand-dark"
                >
                  📞 {booking.driverPhone}
                </a>
              )}
              {smsHref ? (
                <a
                  href={smsHref}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-accent-orange py-3 text-sm font-semibold text-white hover:opacity-95"
                >
                  Message driver (SMS)
                </a>
              ) : (
                <p className="mt-2 text-center text-xs text-white/70">Driver SMS unavailable (no phone on file).</p>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-stone-200 bg-surface-muted p-4">
            <p className="text-sm font-semibold text-navy">Support &amp; compliance</p>
            <ul className="mt-3 divide-y divide-stone-200 text-sm">
              <li>
                <button
                  type="button"
                  className="flex w-full items-center justify-between py-3 text-left text-stone-600 hover:text-brand"
                  onClick={downloadEWayBill}
                >
                  Download e-way bill
                  <IconChevronRight className="h-4 w-4 text-stone-400" />
                </button>
              </li>
              <li>
                <a
                  href={`mailto:support@cargolink.local?subject=${encodeURIComponent(`Issue with shipment ${ref}`)}&body=${encodeURIComponent(`Booking ID: ${booking.id}\n${trackingUrl}\n\nDescribe the issue:\n`)}`}
                  className="flex w-full items-center justify-between py-3 text-left text-stone-600 hover:text-brand"
                >
                  Report a problem
                  <IconChevronRight className="h-4 w-4 text-stone-400" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tracking;
