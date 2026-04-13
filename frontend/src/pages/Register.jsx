import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerRequest } from '../services/authService';
import CargoLogo from '../components/CargoLogo';

function normalizePhoneDigits(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

function isValidTenDigitMobile(phone) {
  return normalizePhoneDigits(phone).length === 10;
}

const Register = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CUSTOMER',
    phoneLocal: '',
    vehicleType: 'BIKE',
    capacityKg: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const phone = form.phoneLocal ? `+91${normalizePhoneDigits(form.phoneLocal)}` : '';
    if (!isValidTenDigitMobile(form.phoneLocal)) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }

    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone
      };
      if (form.role === 'DRIVER') {
        payload.vehicleType = form.vehicleType;
        payload.capacityKg = Number(form.capacityKg);
      }
      await registerRequest(payload);
      setSuccess('Registered successfully. You can now log in.');
      setTimeout(() => navigate('/login'), 1000);
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(typeof msg === 'string' ? msg : 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9fa] px-6 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <CargoLogo to="/" />
          <p className="mt-2 text-sm text-stone-600">Precision Logistics Console</p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-8 shadow-stitch md:p-10">
          <h2 className="text-2xl font-bold text-navy">Create Account</h2>
          <p className="mt-1 text-sm text-stone-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand hover:underline">
              Log in
            </Link>
          </p>

          {error && <div className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</div>}
          {success && <div className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{success}</div>}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/15"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="name@company.com"
                className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/15"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-3 pr-10 text-sm focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/15"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '👁️‍🗨️' : '👁️'}
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Mobile number</label>
              <div className="mt-1.5 flex gap-2">
                <span className="flex shrink-0 items-center rounded-lg border border-stone-200 bg-sky-50 px-3 py-2.5 text-sm font-medium text-navy">
                  +91
                </span>
                <input
                  name="phoneLocal"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={form.phoneLocal}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="min-w-0 flex-1 rounded-lg border border-stone-200 px-3 py-2.5 text-sm focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/15"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Account type</label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, role: 'CUSTOMER' }))}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 text-sm font-semibold transition-colors ${
                    form.role === 'CUSTOMER'
                      ? 'border-brand bg-orange-50 text-navy shadow-sm'
                      : 'border-stone-200 bg-stone-50/80 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  <span className="text-xl">👤</span>
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, role: 'DRIVER' }))}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 text-sm font-semibold transition-colors ${
                    form.role === 'DRIVER'
                      ? 'border-brand bg-orange-50 text-navy shadow-sm'
                      : 'border-stone-200 bg-stone-50/80 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  <span className="text-xl">🚚</span>
                  Driver
                </button>
              </div>
            </div>

            {form.role === 'DRIVER' && (
              <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-4">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-brand">
                  <span className="mr-1">ⓘ</span> Driver fleet details
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] font-semibold uppercase text-stone-500">Vehicle type</label>
                    <select
                      name="vehicleType"
                      value={form.vehicleType}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
                    >
                      <option value="BIKE">Bike</option>
                      <option value="MINI_TRUCK">Mini Truck</option>
                      <option value="PICKUP_TRUCK">Pickup Truck</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold uppercase text-stone-500">Capacity (kg)</label>
                    <input
                      type="number"
                      name="capacityKg"
                      value={form.capacityKg}
                      onChange={handleChange}
                      placeholder="500"
                      className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-brand-dark py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-brand"
            >
              Register →
            </button>

            <p className="text-center text-xs text-stone-500">
              By clicking Register, you agree to CargoLink&apos;s <span className="font-semibold text-navy">Terms of Service</span> and{' '}
              <span className="font-semibold text-navy">Privacy Policy</span>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
