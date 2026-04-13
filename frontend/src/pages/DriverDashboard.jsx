import React, { useEffect, useState } from 'react';
import {
  acceptBooking,
  getAvailableBookings,
  getMyActiveBookings,
  getMyAllBookings,
  updateBookingStatus
} from '../services/driverService';
import { formatBookingRef } from '../utils/cargoDisplay';

const DriverDashboard = () => {
  const [available, setAvailable] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [allMyBookings, setAllMyBookings] = useState([]);
  const [error, setError] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setDriverLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (err) => {
          console.error("Error getting driver's location:", err);
          setError("Unable to retrieve your location. Location-based features may be limited.");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser. Location-based features may be limited.");
    }
  }, []);

  const load = async () => {
    try {
      setError(null);
      const [avail, active, all] = await Promise.all([
        getAvailableBookings(driverLocation?.latitude, driverLocation?.longitude),
        getMyActiveBookings(),
        getMyAllBookings()
      ]);
      
      const sortedActive = Array.isArray(active) ? [...active].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)) : [];
      const sortedAll = Array.isArray(all) ? [...all].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)) : [];
      
      setAvailable(Array.isArray(avail) ? avail : []);
      setMyBookings(sortedActive);
      setAllMyBookings(sortedAll);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load driver data');
    }
  };

  useEffect(() => {
    load();
  }, [driverLocation]); // Reload when driverLocation changes

  const activeLoads = myBookings.length;
  const totalEarnings = allMyBookings.reduce((sum, b) => {
    if (b.status !== 'DELIVERED') return sum;
    // Use driverEarning if available, otherwise fallback to 90% of price
    const earning = b.driverEarning != null ? b.driverEarning : (b.price * 0.90);
    return sum + earning;
  }, 0);
  
  const todaysEarnings = allMyBookings.reduce((sum, b) => {
    if (b.status !== 'DELIVERED') return sum;
    // Note: b.updatedAt is likely the time it was marked DELIVERED
    const updateDate = b.updatedAt ? new Date(b.updatedAt) : new Date(b.createdAt);
    const isToday = updateDate.toDateString() === new Date().toDateString();
    if (!isToday) return sum;
    
    const earning = b.driverEarning != null ? b.driverEarning : (b.price * 0.90);
    return sum + earning;
  }, 0);

  const handleAccept = async (id) => {
    try {
      await acceptBooking(id);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept booking');
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await updateBookingStatus(id, status);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy dark:text-white">Driver Dashboard</h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-500 dark:text-stone-400">
            Manage your route, accept new cargo, and update delivery status in real time.
          </p>
        </div>
        <div className="flex items-center gap-2">
           <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
           <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Live System Active</span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800 px-4 py-3 text-sm text-red-800 dark:text-red-300 shadow-sm">{error}</div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        <div className="group rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-sm hover:shadow-md transition-all">
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 group-hover:text-brand transition-colors">Today's Earnings</p>
          <p className="mt-2 text-3xl font-bold text-accent-orange">₹{todaysEarnings.toLocaleString('en-IN')}</p>
        </div>
        <div className="group rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-sm hover:shadow-md transition-all">
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 group-hover:text-brand transition-colors">Total Earnings</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">₹{totalEarnings.toLocaleString('en-IN')}</p>
        </div>
        <div className="group relative overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-sm hover:shadow-md transition-all">
          <span className="absolute left-0 top-0 h-full w-1 bg-accent-teal" aria-hidden />
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 group-hover:text-brand transition-colors">Active loads</p>
          <p className="mt-2 text-3xl font-bold text-accent-teal">{activeLoads}</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🚛</span>
              <h2 className="text-lg font-bold text-navy dark:text-white">Active Assignments</h2>
            </div>
            {myBookings.length > 0 && (
              <span className="rounded-full bg-orange-100 dark:bg-orange-900/30 px-2.5 py-1 text-[10px] font-bold uppercase text-orange-800 dark:text-orange-300">
                {myBookings.length} In progress
              </span>
            )}
          </div>
          
          {myBookings.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-stone-200 dark:border-stone-800 p-10 text-center">
              <p className="text-sm text-stone-500 dark:text-stone-400">No active bookings yet. Accept a shipment to start earning.</p>
            </div>
          )}
          
          <div className="space-y-4">
            {myBookings.map((b) => (
              <div
                key={b.id}
                className="group rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-sm hover:shadow-stitch transition-all"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold text-navy dark:text-white group-hover:text-brand transition-colors">{formatBookingRef(b.id)}</p>
                    <p className="text-xs font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wide">
                      {b.goodsType} · {b.weightKg} kg
                    </p>
                  </div>
                  <p className="text-xl font-bold text-accent-orange">₹{b.price.toLocaleString('en-IN')}</p>
                </div>
                
                <div className="mt-5 space-y-4 relative">
                  <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-stone-100 dark:bg-stone-800"></div>
                  <div className="relative pl-6">
                    <span className="absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-2 border-brand bg-white dark:bg-stone-900 shadow-sm"></span>
                    <p className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase">Pickup</p>
                    <p className="text-sm font-medium text-navy dark:text-stone-300 break-words">{b.pickupAddress}</p>
                  </div>
                  <div className="relative pl-6">
                    <span className="absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-2 border-accent-teal bg-white dark:bg-stone-900 shadow-sm"></span>
                    <p className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase">Drop-off</p>
                    <p className="text-sm font-medium text-navy dark:text-stone-300 break-words">{b.dropAddress}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2 pt-5 border-t border-stone-50 dark:border-stone-800">
                  {b.status === 'BOOKED' || b.status === 'MATCHED' ? (
                    <button
                      type="button"
                      onClick={() => handleAccept(b.id)}
                      className="flex-1 rounded-xl bg-brand py-2.5 text-xs font-bold text-white hover:bg-brand-dark transition-all shadow-sm shadow-brand-200/50 dark:shadow-none"
                    >
                      Accept Shipment
                    </button>
                  ) : b.status === 'DRIVER_ASSIGNED' ? (
                    <button
                      type="button"
                      onClick={() => handleStatus(b.id, 'IN_TRANSIT')}
                      className="flex-1 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-900/20 py-2.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition-colors shadow-sm"
                    >
                      Mark In Transit
                    </button>
                  ) : b.status === 'IN_TRANSIT' ? (
                    <button
                      type="button"
                      onClick={() => handleStatus(b.id, 'DELIVERED')}
                      className="flex-1 rounded-xl bg-accent-teal py-2.5 text-xs font-bold text-white hover:bg-teal-700 transition-all shadow-sm shadow-teal-200/50 dark:shadow-none"
                    >
                      Mark Delivered
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="mb-4 flex items-center gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
            <span className="text-xl">📦</span>
            <h2 className="text-lg font-bold text-navy dark:text-white">Open Marketplace</h2>
          </div>
          
          {available.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-stone-200 dark:border-stone-800 p-10 text-center">
               <p className="text-sm text-stone-500 dark:text-stone-400">No shipments available in your area right now.</p>
            </div>
          )}
          
          <div className="grid gap-4 sm:grid-cols-1">
            {available.map((b) => (
              <div key={b.id} className="group rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-sm hover:shadow-stitch transition-all border-l-4 border-l-brand">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display font-bold text-navy dark:text-white text-lg">{formatBookingRef(b.id)}</p>
                    <p className="text-[10px] font-bold uppercase text-stone-400 dark:text-stone-500 mt-1">
                      {b.goodsType} · {b.weightKg}kg
                      {b.distanceKm !== undefined && b.distanceKm !== 0 && (
                        <span className="ml-2 text-brand">({b.distanceKm.toFixed(1)} km away)</span>
                      )}
                    </p>
                  </div>
                  <p className="text-xl font-bold text-accent-orange">₹{b.price.toLocaleString('en-IN')}</p>
                </div>
                
                <div className="mt-4 space-y-2 text-sm text-navy dark:text-stone-300">
                  <p className="break-words line-clamp-1 opacity-80"><span className="font-bold text-stone-400 mr-1">A</span> {b.pickupAddress}</p>
                  <p className="break-words line-clamp-1 opacity-80"><span className="font-bold text-stone-400 mr-1">B</span> {b.dropAddress}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleAccept(b.id)}
                  className="mt-5 w-full rounded-xl bg-navy dark:bg-brand py-3 text-sm font-bold text-white hover:bg-navy-deep dark:hover:bg-brand-dark transition-all shadow-lg shadow-navy/10 dark:shadow-none"
                >
                  Accept Shipment
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default DriverDashboard;
