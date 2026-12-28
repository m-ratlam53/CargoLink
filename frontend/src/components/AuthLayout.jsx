import React from 'react';
import CargoLogo from './CargoLogo';
import ThemeToggle from './ThemeToggle';

/** Centered card used by the login and register pages. */
const AuthLayout = ({ title, subtitle, children }) => (
  <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
    <div className="absolute right-4 top-4">
      <ThemeToggle />
    </div>
    <main className="w-full max-w-md">
      <div className="mb-8 text-center">
        <CargoLogo to="/" size="lg" />
      </div>
      <div className="card p-6 sm:p-8">
        <h1 className="title">{title}</h1>
        <p className="muted mt-1">{subtitle}</p>
        {children}
      </div>
    </main>
  </div>
);

export default AuthLayout;
