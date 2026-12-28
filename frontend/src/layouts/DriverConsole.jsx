import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ConsoleLayout from '../components/ConsoleLayout';

const DriverConsole = () => {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (role !== 'DRIVER') return <Navigate to="/" replace />;
  return (
    <ConsoleLayout audience="driver">
      <Outlet />
    </ConsoleLayout>
  );
};

export default DriverConsole;
