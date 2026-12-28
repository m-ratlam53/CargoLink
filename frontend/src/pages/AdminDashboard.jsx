import React, { useState } from 'react';
import { getAdminBookings, getAdminDrivers, getAdminStats, getAdminUsers } from '../services/adminService';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';
import usePolling from '../hooks/usePolling';
import { errorMessage, formatBookingRef, formatDateTime, formatPrice, statusLabel, vehicleLabel } from '../utils/cargoDisplay';
import { downloadCsv } from '../utils/csv';

const PAGE_SIZE = 10;

/** `value` is used for search and CSV export; `render` only when the table looks different. */
const TABLES = {
  bookings: {
    label: 'Bookings',
    columns: [
      { head: 'Booking', value: (b) => formatBookingRef(b.id) },
      { head: 'Created', value: (b) => b.createdAt, render: (b) => formatDateTime(b.createdAt) },
      { head: 'Customer', value: (b) => b.user?.name },
      { head: 'Pickup', value: (b) => b.pickupAddress, wide: true },
      { head: 'Drop-off', value: (b) => b.dropAddress, wide: true },
      { head: 'Status', value: (b) => statusLabel(b.status), render: (b) => <StatusBadge status={b.status} /> },
      { head: 'Price', value: (b) => b.price, render: (b) => formatPrice(b.price) },
      { head: 'Driver', value: (b) => b.driver?.name }
    ]
  },
  users: {
    label: 'Users',
    columns: [
      { head: 'ID', value: (u) => u.id },
      { head: 'Name', value: (u) => u.name },
      { head: 'Email', value: (u) => u.email },
      { head: 'Phone', value: (u) => u.phone },
      { head: 'Role', value: (u) => statusLabel(u.role) }
    ]
  },
  drivers: {
    label: 'Drivers',
    columns: [
      { head: 'ID', value: (d) => d.id },
      { head: 'Name', value: (d) => d.user?.name },
      { head: 'Email', value: (d) => d.user?.email },
      { head: 'Vehicle', value: (d) => vehicleLabel(d.vehicleType) },
      { head: 'Capacity (kg)', value: (d) => d.capacityKg },
      { head: 'Available', value: (d) => (d.available ? 'Yes' : 'No') }
    ]
  }
};

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('bookings');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  usePolling(async () => {
    try {
      const [stats, bookings, users, drivers] = await Promise.all([
        getAdminStats(),
        getAdminBookings(),
        getAdminUsers(),
        getAdminDrivers()
      ]);
      setData({ stats, bookings, users, drivers });
      setError(null);
    } catch (err) {
      setError(errorMessage(err, 'Failed to load admin data'));
    }
  }, 10000);

  if (!data) {
    return error ? <Alert>{error}</Alert> : <div className="skeleton h-96" aria-label="Loading dashboard" />;
  }

  const { stats } = data;
  const { columns } = TABLES[tab];
  const term = search.trim().toLowerCase();
  const rows = data[tab].filter(
    (row) => !term || columns.some((c) => String(c.value(row) ?? '').toLowerCase().includes(term))
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = rows.slice(start, start + PAGE_SIZE);

  const kpis = [
    ['Active bookings', stats.activeBookings],
    ['Total bookings', stats.totalBookings],
    ['Users', stats.totalUsers],
    ['Drivers', stats.totalDrivers],
    ['Delivered revenue', formatPrice(stats.totalRevenue)],
    ['Platform earnings', formatPrice(stats.platformEarnings)]
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="title">Admin dashboard</h1>
        <p className="muted mt-1">Bookings, users and drivers. Refreshes every 10 seconds.</p>
      </div>
      <Alert>{error}</Alert>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {kpis.map(([label, value]) => (
          <div key={label} className="card p-4 sm:p-5">
            <p className="eyebrow">{label}</p>
            <p className="mt-1 text-xl font-bold text-navy dark:text-white sm:text-2xl">{value}</p>
          </div>
        ))}
      </div>

      <section className="card">
        <div className="flex flex-wrap items-center gap-3 border-b border-stone-100 p-4 dark:border-stone-800">
          <div className="tabs" role="group" aria-label="Table">
            {Object.entries(TABLES).map(([id, t]) => (
              <button
                key={id}
                type="button"
                className="tab"
                aria-pressed={tab === id}
                onClick={() => {
                  setTab(id);
                  setPage(1);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${tab}`}
            aria-label={`Search ${tab}`}
            className="input min-w-0 flex-1 basis-40"
          />
          <button
            type="button"
            className="btn-secondary"
            disabled={rows.length === 0}
            onClick={() =>
              downloadCsv(
                `cargolink-${tab}.csv`,
                columns.map((c) => c.head),
                rows.map((r) => columns.map((c) => c.value(r)))
              )
            }
          >
            Export CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800">
                {columns.map((c) => (
                  <th key={c.head} scope="col" className="eyebrow whitespace-nowrap px-4 py-3">
                    {c.head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-navy dark:divide-stone-800 dark:text-stone-200">
              {visible.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.head} className={`px-4 py-3 ${c.wide ? 'min-w-[200px]' : 'whitespace-nowrap'}`}>
                      {c.wide ? (
                        <span className="line-clamp-2" title={c.value(row)}>
                          {c.value(row)}
                        </span>
                      ) : (
                        (c.render ? c.render(row) : c.value(row)) ?? '—'
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="muted p-10 text-center">{term ? `No ${tab} match "${search.trim()}".` : `No ${tab} yet.`}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 p-4 dark:border-stone-800">
          <p className="muted">{rows.length > 0 && `${start + 1}–${start + visible.length} of ${rows.length}`}</p>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-secondary" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
              Previous
            </button>
            <span className="muted">
              Page {currentPage} of {pageCount}
            </span>
            <button type="button" className="btn-secondary" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
