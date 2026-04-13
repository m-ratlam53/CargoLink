import React, { useEffect, useState } from 'react';
import { getAdminBookings, getAdminDrivers, getAdminStats, getAdminUsers } from '../services/adminService';
import { formatBookingRef, initials, statusBadgeClass, statusLabel } from '../utils/cargoDisplay';

const PAGE_SIZE = 10;

function csvCell(v) {
  const s = String(v ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function downloadCsv(filename, headers, rows) {
  const lines = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [tab, setTab] = useState('bookings');
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setError(null);
        const [s, b, u, d] = await Promise.all([
          getAdminStats(),
          getAdminBookings(),
          getAdminUsers(),
          getAdminDrivers()
        ]);
        
        const sortedB = Array.isArray(b) ? [...b].sort((x, y) => new Date(y.createdAt || 0) - new Date(x.createdAt || 0)) : [];
        const sortedU = Array.isArray(u) ? [...u].sort((x, y) => new Date(y.createdAt || 0) - new Date(x.createdAt || 0)) : [];
        const sortedD = Array.isArray(d) ? [...d].sort((x, y) => new Date(y.createdAt || 0) - new Date(x.createdAt || 0)) : [];

        setStats(s || null);
        setBookings(sortedB);
        setUsers(sortedU);
        setDrivers(sortedD);
      } catch (err) {
        console.error('Admin data load error:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load admin data');
      }
    };
    load();
    const interval = setInterval(load, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [tab]);

  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 4000);
    return () => window.clearTimeout(t);
  }, [banner]);

  const revenueDisplay = stats?.totalRevenue != null && !isNaN(Number(stats.totalRevenue)) 
    ? `₹${Number(stats.totalRevenue).toLocaleString()}` 
    : '—';
  const platformEarningsDisplay = stats?.platformEarnings != null && !isNaN(Number(stats.platformEarnings)) 
    ? `₹${Number(stats.platformEarnings).toLocaleString()}` 
    : '—';

  const tableData = tab === 'bookings' ? bookings : tab === 'users' ? users : drivers;
  const totalItems = tableData.length;
  const pageCount = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const start = (safePage - 1) * PAGE_SIZE;
  const slice = tableData.slice(start, start + PAGE_SIZE);
  const end = Math.min(start + slice.length, totalItems);

  const handleExport = () => {
    if (tab === 'bookings') {
      downloadCsv(
        'cargolink-bookings.csv',
        ['id', 'customer', 'pickup', 'drop', 'status', 'price', 'driver'],
        bookings.map((b) => [
          b.id,
          b.user?.name || '',
          b.pickupAddress || '',
          b.dropAddress || '',
          b.status,
          b.price,
          b.driver?.name || ''
        ])
      );
    } else if (tab === 'users') {
      downloadCsv(
        'cargolink-users.csv',
        ['id', 'name', 'email', 'role'],
        users.map((u) => [u.id, u.name, u.email, u.role])
      );
    } else {
      downloadCsv(
        'cargolink-drivers.csv',
        ['id', 'name', 'email', 'vehicleType', 'capacityKg', 'available'],
        drivers.map((d) => [d.id, d.user?.name, d.user?.email, d.vehicleType, d.capacityKg, d.available])
      );
    }
    setBanner(`Exported ${tab} to CSV.`);
  };

  const copyBookingId = async (bookingId) => {
    try {
      await navigator.clipboard.writeText(String(bookingId));
      setBanner(`Copied booking ID ${bookingId} to clipboard.`);
    } catch {
      setBanner('Could not copy to clipboard.');
    }
  };

  const tabLabel = tab === 'bookings' ? 'bookings' : tab === 'users' ? 'users' : 'drivers';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">Logistics console</h1>
        <p className="mt-1 text-sm text-stone-500">Overview of network health, bookings, and fleet.</p>
      </div>

      {banner && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">
          {banner}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      {stats && (
        <div id="admin-kpi-row" className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <StatKpi label="Total bookings" value={stats.totalBookings} hint="+12%" icon="📦" hintPositive />
          <StatKpi label="Active users" value={stats.totalUsers} hint="+5.4%" hintPositive />
          <StatKpi label="Verified drivers" value={stats.totalDrivers} hint="-2.1%" hintPositive={false} />
          <StatKpi label="Total Revenue (All)" value={revenueDisplay} hint="+24.8%" hintPositive icon="" />
          <StatKpi label="Platform Earnings (10%)" value={platformEarningsDisplay} hint="+1.2%" hintPositive icon="💰" />
          <StatKpi label="Active bookings" value={stats.activeBookings} sub="Active now" accent />
        </div>
      )}

      <div className="rounded-2xl border border-stone-200 bg-white shadow-card">
        <div className="flex flex-col gap-4 border-b border-stone-100 p-4 md:flex-row md:items-center md:justify-between md:px-6">
          <div className="flex flex-wrap gap-2 rounded-full bg-stone-100 p-1">
            {[
              { id: 'bookings', label: 'Bookings' },
              { id: 'users', label: 'Users' },
              { id: 'drivers', label: 'Drivers' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  tab === t.id ? 'bg-white text-navy shadow-sm' : 'text-stone-500 hover:text-navy'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Export CSV
          </button>
        </div>

        <div className="overflow-x-auto p-4 md:p-6">
          {tab === 'bookings' && (
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  <th className="pb-3 pr-4">Booking ID</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Route</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Value</th>
                  <th className="pb-3 pr-4">Driver</th>
                  <th className="pb-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {slice.map((b) => (
                  <tr key={b.id} className="text-navy">
                    <td className="py-4 pr-4 font-mono text-xs font-semibold">#{formatBookingRef(b.id)}</td>
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-200 text-xs font-bold">
                          {initials(b.user?.name || '?')}
                        </span>
                        <span className="font-medium">{b.user?.name || '—'}</span>
                      </div>
                    </td>
                    <td className="max-w-md py-4 pr-4 text-xs text-stone-600">
                      <p className="line-clamp-2 [overflow-wrap:anywhere]">
                        {b.pickupAddress} → {b.dropAddress}
                      </p>
                    </td>
                    <td className="py-4 pr-4">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusBadgeClass(b.status)}`}>
                        {statusLabel(b.status)}
                      </span>
                    </td>
                    <td className="py-4 pr-4 font-semibold">₹{b.price}</td>
                    <td className="py-4 pr-4 text-stone-600">{b.driver?.name || '—'}</td>
                    <td className="py-4">
                      <button
                        type="button"
                        onClick={() => copyBookingId(b.id)}
                        className="text-xs font-semibold text-brand hover:underline"
                      >
                        Copy ID
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'users' && (
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  <th className="pb-3 pr-4">ID</th>
                  <th className="pb-3 pr-4">Name</th>
                  <th className="pb-3 pr-4">Email</th>
                  <th className="pb-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {slice.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">{u.id}</td>
                    <td className="py-3 pr-4 font-medium text-navy">{u.name}</td>
                    <td className="py-3 pr-4">{u.email}</td>
                    <td className="py-3">{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'drivers' && (
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  <th className="pb-3 pr-4">ID</th>
                  <th className="pb-3 pr-4">Name</th>
                  <th className="pb-3 pr-4">Email</th>
                  <th className="pb-3 pr-4">Vehicle</th>
                  <th className="pb-3 pr-4">Capacity</th>
                  <th className="pb-3">Available</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {slice.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 pr-4">{d.id}</td>
                    <td className="py-3 pr-4 font-medium text-navy">{d.user?.name}</td>
                    <td className="py-3 pr-4">{d.user?.email}</td>
                    <td className="py-3 pr-4">{d.vehicleType}</td>
                    <td className="py-3 pr-4">{d.capacityKg} kg</td>
                    <td className="py-3">{d.available ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-stone-100 px-6 py-4 text-sm text-stone-500 md:flex-row">
          <p>
            {totalItems === 0
              ? `No ${tabLabel}`
              : `Showing ${start + 1}–${end} of ${totalItems} ${tabLabel}`}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`h-8 min-w-[2rem] rounded-lg px-2 text-sm font-semibold ${
                  p === safePage ? 'bg-brand text-white' : 'border border-stone-200 bg-white text-navy hover:bg-stone-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatKpi = ({ label, value, hint, hintPositive, icon, sub, accent }) => (
  <div
    className={`rounded-2xl border border-stone-200 bg-white p-5 shadow-card ${accent ? 'ring-1 ring-orange-100' : ''}`}
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{label}</p>
        <p className="mt-2 text-2xl font-bold text-navy">{value}</p>
        {hint && (
          <p className={`mt-1 text-xs font-semibold ${hintPositive ? 'text-sky-600' : 'text-red-500'}`}>{hint}</p>
        )}
        {sub && <p className="mt-1 text-xs font-semibold text-accent-orange">{sub}</p>}
      </div>
      {icon && <span className="text-2xl opacity-90">{icon}</span>}
    </div>
  </div>
);

export default AdminDashboard;
