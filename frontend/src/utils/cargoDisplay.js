/** @param {string} vt */
export function vehicleLabel(vt) {
  const m = {
    BIKE: 'Bike',
    MINI_TRUCK: 'Mini truck',
    PICKUP_TRUCK: 'Pickup truck'
  };
  return m[vt] || vt || '—';
}

export const GOODS_LABELS = {
  ELECTRONICS: 'Electronics',
  FURNITURE: 'Furniture / industrial',
  FOOD: 'Food & perishables',
  DOCUMENTS: 'Documents',
  OTHER: 'Other'
};

export function goodsLabel(type) {
  return GOODS_LABELS[type] || type || '—';
}

export function formatBookingRef(id) {
  return `CL-${String(id).padStart(5, '0')}`;
}

export function formatAmount(value) {
  return Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPrice(value) {
  return `₹${formatAmount(value)}`;
}

export function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/** Message from the API if there is one, otherwise something the user can act on. */
export function errorMessage(err, fallback) {
  const msg = err.response?.data?.message;
  if (typeof msg === 'string' && msg) return msg;
  if (!err.response) return 'Cannot reach the server. Check your connection and try again.';
  return fallback;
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
    BOOKED: 'bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-stone-100',
    MATCHED: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200',
    DRIVER_ASSIGNED: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
    IN_TRANSIT: 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200',
    DELIVERED: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200'
  };
  return s[status] || 'bg-stone-100 text-stone-700';
}

/** DRIVER_ASSIGNED -> "Driver assigned" */
export function statusLabel(status) {
  if (!status) return '';
  const text = String(status).replace(/_/g, ' ').toLowerCase();
  return text[0].toUpperCase() + text.slice(1);
}
