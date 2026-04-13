import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import BookingForm from './pages/BookingForm';
import MyBookings from './pages/MyBookings';
import Tracking from './pages/Tracking';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CustomerConsole from './layouts/CustomerConsole';
import DriverConsole from './layouts/DriverConsole';
import AdminConsole from './layouts/AdminConsole';

const App = () => {
  return (
    <div className="min-h-screen flex flex-col">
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
    </div>
  );
};

export default App;
