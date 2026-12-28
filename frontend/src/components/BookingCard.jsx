import React from 'react';
import { Link } from 'react-router-dom';
import { formatBookingRef, formatDateTime, formatPrice, goodsLabel } from '../utils/cargoDisplay';
import RouteSummary from './RouteSummary';
import StatusBadge from './StatusBadge';

const BookingCard = ({ booking }) => (
  <Link
    to={`/track/${booking.id}`}
    className="card flex flex-col p-5 transition hover:border-brand/50 hover:shadow-stitch dark:hover:border-brand-muted/60"
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="heading">{formatBookingRef(booking.id)}</p>
        <p className="muted">{formatDateTime(booking.createdAt)}</p>
      </div>
      <StatusBadge status={booking.status} />
    </div>
    <div className="my-4 flex-1">
      <RouteSummary pickup={booking.pickupAddress} drop={booking.dropAddress} clamp />
    </div>
    <div className="flex items-end justify-between gap-3 border-t border-stone-100 pt-4 dark:border-stone-800">
      <p className="muted">
        {goodsLabel(booking.goodsType)}, {booking.weightKg} kg
        {booking.driverName && <span className="block">Driver: {booking.driverName}</span>}
      </p>
      <p className="text-lg font-bold text-navy dark:text-white">{formatPrice(booking.price)}</p>
    </div>
  </Link>
);

export default BookingCard;
