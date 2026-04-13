import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CargoLogo from './CargoLogo';
import FlashBar from './FlashBar';
import { IconBell, IconLayout, IconPackage, IconSettings, IconTruck, IconSun, IconMoon } from './Icons';
import { useTheme } from '../context/ThemeContext';

/**
 * @param {'customer' | 'driver' | 'admin'} audience
 */
const ConsoleLayout = ({ audience, children }) => {
  const { name, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [headerNotice, setHeaderNotice] = useState(null);

  const base = 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors';
  const active = 'bg-amber-100/80 text-brand-dark border-l-[3px] border-brand pl-[9px]';
  const idle = 'text-stone-600 hover:bg-stone-100/80 border-l-[3px] border-transparent pl-[9px]';

  const rootPath =
    audience === 'customer' ? '/book' : audience === 'driver' ? '/driver' : '/admin';

  const shipmentsPath =
    audience === 'customer' ? '/my-bookings' : audience === 'driver' ? '/driver' : '/admin';

  const topTabActive = (tab) => {
    if (tab === 'dashboard') {
      if (audience === 'customer') return pathname.startsWith('/book');
      return pathname === '/driver' || pathname === '/admin';
    }
    if (tab === 'shipments') {
      if (audience === 'customer') return pathname.startsWith('/my-bookings') || pathname.startsWith('/track');
      return pathname === '/driver' || pathname === '/admin';
    }
    return false;
  };

  const tabClass = (tab) => {
    const on = topTabActive(tab);
    return `relative pb-3 text-sm font-medium ${on ? 'text-brand' : 'text-stone-500 hover:text-navy'}`;
  };

  const tabUnderline = (tab) =>
    topTabActive(tab) ? (
      <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-brand" />
    ) : null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const customerTrackingSidebar = audience === 'customer' && pathname.startsWith('/track');

  const consoleHomeActive =
    audience === 'driver' ? pathname === '/driver' : audience === 'admin' ? pathname === '/admin' : false;

  return (
    <div className="flex min-h-screen bg-surface-page">
      <aside className="sticky top-0 flex h-screen w-[220px] shrink-0 flex-col border-r border-stone-200/90 bg-surface-cream px-3 py-6 lg:w-60">
        <div className="px-1">
          <CargoLogo to={rootPath} subtitle="Logistics Console" />
        </div>

        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {audience === 'customer' ? (
            <>
              <NavLink to="/book" end className={({ isActive }) => `${base} ${isActive ? active : idle}`}>
                <IconLayout className="h-5 w-5 shrink-0 opacity-80" />
                Overview
              </NavLink>
              <NavLink to="/my-bookings" className={({ isActive }) => `${base} ${isActive ? active : idle}`}>
                <IconPackage className="h-5 w-5 shrink-0 opacity-80" />
                Shipments
              </NavLink>
              <Link to="/my-bookings" className={`${base} ${customerTrackingSidebar ? active : idle}`}>
                <IconTruck className="h-5 w-5 shrink-0 opacity-80" />
                Tracking
              </Link>
            </>
          ) : (
            <>
              <Link to={rootPath} className={`${base} ${consoleHomeActive ? active : idle}`}>
                <IconLayout className="h-5 w-5 shrink-0 opacity-80" />
                Overview
              </Link>
              <Link to={shipmentsPath} className={`${base} ${consoleHomeActive ? active : idle}`}>
                <IconPackage className="h-5 w-5 shrink-0 opacity-80" />
                Shipments
              </Link>
              <Link to={shipmentsPath} className={`${base} ${consoleHomeActive ? active : idle}`}>
                <IconTruck className="h-5 w-5 shrink-0 opacity-80" />
                Tracking
              </Link>
            </>
          )}
        </nav>

        {audience === 'customer' && (
          <NavLink
            to="/book"
            className="mb-4 rounded-xl bg-brand px-4 py-3 text-center text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
          >
            + New Shipment
          </NavLink>
        )}

        <div className="mt-auto space-y-1 border-t border-stone-200/80 pt-4">
          <button type="button" onClick={handleLogout} className={`${base} w-full text-left text-red-600 ${idle}`}>
            <span className="text-lg">↪</span>
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {audience === 'driver' && (
          <header className="sticky top-0 z-20 border-b border-stone-200/90 bg-white/95 backdrop-blur-sm">
            <FlashBar message={headerNotice} onDismiss={() => setHeaderNotice(null)} />
            <div className="flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-8">
              <div className="flex flex-wrap items-end gap-6">
                <NavLink to={audience === 'customer' ? '/book' : rootPath} className={tabClass('dashboard')}>
                  Dashboard
                  {tabUnderline('dashboard')}
                </NavLink>
                <NavLink to={shipmentsPath} className={tabClass('shipments')}>
                  Shipments
                  {tabUnderline('shipments')}
                </NavLink>
                <span className={`${tabClass('fleet')} cursor-default opacity-40`} title="Not available in this build">
                  Fleet
                </span>
                <span className={`${tabClass('analytics')} cursor-default opacity-40`} title="Not available in this build">
                  Analytics
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
                  aria-label="Toggle Theme"
                  onClick={toggleTheme}
                >
                  {resolvedTheme === 'dark' ? <IconSun className="h-5 w-5" /> : <IconMoon className="h-5 w-5" />}
                </button>
                <button
                  type="button"
                  className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
                  aria-label="Notifications"
                  onClick={() =>
                    setHeaderNotice('In-app notifications are not configured yet. Check your email for booking updates.')
                  }
                >
                  <IconBell className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
                  aria-label="Settings"
                  onClick={() =>
                    setHeaderNotice('Account settings are managed from your profile on the backend. Contact an admin to change your role.')
                  }
                >
                  <IconSettings className="h-5 w-5" />
                </button>
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-xs font-semibold text-white"
                  title={name || 'User'}
                >
                  {(name || 'U').slice(0, 1).toUpperCase()}
                </div>
              </div>
            </div>
          </header>
        )}

        <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
};

export default ConsoleLayout;
