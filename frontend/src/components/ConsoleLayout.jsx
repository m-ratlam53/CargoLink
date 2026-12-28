import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CargoLogo from './CargoLogo';
import ThemeToggle from './ThemeToggle';
import { initials } from '../utils/cargoDisplay';
import { IconLayout, IconPackage, IconTruck } from './Icons';

const NAV = {
  customer: [
    { to: '/book', label: 'New booking', icon: IconLayout, match: ['/book'] },
    { to: '/my-bookings', label: 'Shipments', icon: IconPackage, match: ['/my-bookings', '/track'] }
  ],
  driver: [{ to: '/driver', label: 'Dashboard', icon: IconTruck, match: ['/driver'] }],
  admin: [{ to: '/admin', label: 'Dashboard', icon: IconLayout, match: ['/admin'] }]
};

const SUBTITLE = { customer: 'Customer', driver: 'Driver', admin: 'Admin' };

/** Shell for all signed-in pages: a sidebar on large screens, a top bar with tabs on small ones. */
const ConsoleLayout = ({ audience, children }) => {
  const { name, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const items = NAV[audience];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLink = ({ to, label, icon: Icon, match }) => {
    const current = match.some((m) => pathname.startsWith(m));
    return (
      <Link
        key={to}
        to={to}
        aria-current={current ? 'page' : undefined}
        className={`flex flex-1 items-center justify-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors lg:flex-none lg:justify-start ${
          current
            ? 'bg-brand/10 text-brand-dark dark:bg-brand/30 dark:text-white'
            : 'text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800'
        }`}
      >
        <Icon className="h-5 w-5 shrink-0" />
        {label}
      </Link>
    );
  };

  const avatar = (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-teal text-xs font-semibold text-white"
      title={name || undefined}
    >
      {initials(name)}
    </span>
  );

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-stone-200 bg-surface-cream px-4 py-6 dark:border-stone-800 dark:bg-stone-900 lg:flex">
        <CargoLogo to={items[0].to} subtitle={SUBTITLE[audience]} className="px-2" />
        <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Main">
          {items.map(navLink)}
        </nav>
        <div className="border-t border-stone-200 pt-4 dark:border-stone-800">
          <div className="flex items-center gap-3">
            {avatar}
            <p className="heading min-w-0 flex-1 truncate text-sm">{name}</p>
            <ThemeToggle />
          </div>
          <button type="button" onClick={handleLogout} className="btn-secondary mt-4 w-full">
            Log out
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-[1100] border-b border-stone-200 bg-white px-4 py-3 dark:border-stone-800 dark:bg-stone-900 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <CargoLogo to={items[0].to} />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {avatar}
            <button type="button" onClick={handleLogout} className="link text-sm">
              Log out
            </button>
          </div>
        </div>
        {items.length > 1 && (
          <nav className="mt-3 flex gap-2" aria-label="Main">
            {items.map(navLink)}
          </nav>
        )}
      </header>

      <main className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
};

export default ConsoleLayout;
