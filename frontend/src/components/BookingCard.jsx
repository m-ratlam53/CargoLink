import React from 'react';
import { statusBadgeClass, statusLabel, formatBookingRef } from '../utils/cargoDisplay';

const BookingCard = ({ booking, onClick }) => {
  const badge = statusBadgeClass(booking.status);
  const ref = formatBookingRef(booking.id);
  const when = booking.createdAt ? new Date(booking.createdAt).toLocaleString() : '';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-card transition hover:border-brand/40 hover:shadow-stitch"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Booking ID</p>
          <p className="mt-1 font-display text-lg font-bold text-navy">{ref}</p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${badge}`}>
          {statusLabel(booking.status)}
        </span>
      </div>

      <div className="mt-4 rounded-xl bg-stone-50 p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-navy">
          <span className="text-base">📦</span>
          {String(booking.goodsType || '').replace(/_/g, ' ')}
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs text-stone-600">
          <span>⚖</span>
          {booking.weightKg} kg
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-stone-100 pt-4">
        <div>
          <p className="text-[10px] font-semibold uppercase text-stone-400">Booked</p>
          <p className="text-xs text-stone-600">{when}</p>
          {booking.driverName && <p className="mt-1 text-sm font-medium text-navy">{booking.driverName}</p>}
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold uppercase text-stone-400">Amount</p>
          <p className="text-xl font-bold text-navy">₹{booking.price}</p>
        </div>
      </div>
    </button>
  );
};

export default BookingCard;
