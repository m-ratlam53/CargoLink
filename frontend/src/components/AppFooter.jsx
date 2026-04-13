import React from 'react';
import { Link } from 'react-router-dom';
import CargoLogo from './CargoLogo';

const AppFooter = ({ className = '' }) => (
  <footer className={`border-t border-stone-200/60 bg-white dark:bg-stone-900/50 dark:border-stone-800/60 pt-16 pb-8 ${className}`}>
    <div className="mx-auto max-w-6xl px-4 lg:px-8">
      <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {/* Brand Column */}
        <div className="col-span-full lg:col-span-1">
          <CargoLogo to="/" subtitle="Precision Logistics Platform" />
          <p className="mt-4 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
            Orchestrating local delivery networks with speed, transparency, and data-driven efficiency.
          </p>
        </div>

        {/* Links Columns */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-navy dark:text-white">Product</h4>
          <ul className="mt-6 space-y-3">
            {['Booking', 'Tracking', 'Fleet', 'Analytics'].map(link => (
              <li key={link}>
                <span className="text-sm text-stone-500 hover:text-brand cursor-not-allowed opacity-60 dark:text-stone-400">
                  {link}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-navy dark:text-white">Company</h4>
          <ul className="mt-6 space-y-3">
            {['About', 'Network', 'Compliance', 'Safety'].map(link => (
              <li key={link}>
                <span className="text-sm text-stone-500 hover:text-brand cursor-not-allowed opacity-60 dark:text-stone-400">
                  {link}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-navy dark:text-white">Support</h4>
          <ul className="mt-6 space-y-3">
            {['Help Center', 'API Docs', 'Legal', 'Privacy'].map(link => (
              <li key={link}>
                <span className="text-sm text-stone-500 hover:text-brand cursor-not-allowed opacity-60 dark:text-stone-400">
                  {link}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-16 border-t border-stone-100 dark:border-stone-800 pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stone-400 dark:text-stone-500">
          © {new Date().getFullYear()} CargoLink Precision Logistics. All rights reserved.
        </p>
        <div className="flex items-center gap-6">
          <span className="text-xs text-stone-400 dark:text-stone-500 hover:text-brand transition-colors cursor-pointer">Privacy Policy</span>
          <span className="text-xs text-stone-400 dark:text-stone-500 hover:text-brand transition-colors cursor-pointer">Terms of Service</span>
        </div>
      </div>
    </div>
  </footer>
);

export default AppFooter;
