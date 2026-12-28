import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import CustomerConsole from './layouts/CustomerConsole';
import DriverConsole from './layouts/DriverConsole';
import AdminConsole from './layouts/AdminConsole';

// Loaded on demand, so visitors don't download maps and dashboards they can't see
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const BookingForm = lazy(() => import('./pages/BookingForm'));
const MyBookings = lazy(() => import('./pages/MyBookings'));
const Tracking = lazy(() => import('./pages/Tracking'));
const DriverDashboard = lazy(() => import('./pages/DriverDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const App = () => (
  <Suspense fallback={<p className="muted p-12 text-center">Loading…</p>}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<CustomerConsole />}>
        <Route path="/book" element={<BookingForm />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/track/:id" element={<Tracking />} />
      </Route>

      <Route element={<DriverConsole />}>
        <Route path="/driver" element={<DriverDashboard />} />
      </Route>

      <Route element={<AdminConsole />}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense>
);

export default App;
