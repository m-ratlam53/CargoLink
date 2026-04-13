import React from 'react';
import { Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { IconSun, IconMoon, IconBell } from '../components/Icons';
import CargoLogo from '../components/CargoLogo';

const DriverConsole = () => {
  const { token, role, logout, name } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  if (!token) return <Navigate to="/login" replace />;
  if (role !== 'DRIVER') return <Navigate to="/" replace />;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface-page flex flex-col">
      <header className="sticky top-0 z-20 border-b border-stone-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 lg:px-8">
          <CargoLogo to="/driver" subtitle="Driver Console" />
          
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
            >
              <IconBell className="h-5 w-5" />
            </button>
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-xs font-semibold text-white"
              title={name || 'Driver'}
            >
              {(name || 'D').slice(0, 1).toUpperCase()}
            </div>
            <button 
              type="button" 
              onClick={handleLogout} 
              className="text-sm font-semibold text-red-600 hover:text-red-700 ml-2"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

export default DriverConsole;
