import React from 'react';
import { Link } from 'react-router-dom';
import CargoLogo from './CargoLogo';

const AppFooter = () => (
  <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 lg:px-8">
    <CargoLogo to="/" />
    <nav className="flex gap-6 text-sm" aria-label="Footer">
      <Link to="/login" className="link">
        Log in
      </Link>
      <Link to="/register" className="link">
        Register
      </Link>
    </nav>
    <p className="muted w-full">© {new Date().getFullYear()} CargoLink</p>
  </footer>
);

export default AppFooter;
