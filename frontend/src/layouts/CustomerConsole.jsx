import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ConsoleLayout from '../components/ConsoleLayout';

const CustomerConsole = () => {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (role !== 'CUSTOMER') return <Navigate to="/" replace />;
  return (
    <ConsoleLayout audience="customer">
      <Outlet />
    </ConsoleLayout>
  );
};

export default CustomerConsole;
