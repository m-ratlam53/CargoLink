/** @param {string} vt */
export function vehicleLabel(vt) {
  const m = {
    BIKE: 'Bike',
    MINI_TRUCK: 'Mini Truck (Tata Ace)',
    PICKUP_TRUCK: 'Pickup Truck'
  };
  return m[vt] || vt || '—';
}

export function formatBookingRef(id) {
  return `CL-${String(id).padStart(5, '0')}`;
}

export function initials(name) {
  if (!name || !name.trim()) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** @param {string} status */
export function statusBadgeClass(status) {
  const s = {
    BOOKED: 'bg-stone-200 text-stone-800',
    MATCHED: 'bg-orange-100 text-orange-800',
    DRIVER_ASSIGNED: 'bg-sky-100 text-sky-800',
    IN_TRANSIT: 'bg-amber-100 text-amber-900',
    DELIVERED: 'bg-emerald-100 text-emerald-900'
  };
  return s[status] || 'bg-stone-100 text-stone-700';
}

export function statusLabel(status) {
  if (!status) return '';
  return String(status).replace(/_/g, ' ');
}
