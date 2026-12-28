import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerRequest } from '../services/authService';
import Alert from '../components/Alert';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { errorMessage } from '../utils/cargoDisplay';

// Same limits as the backend
const VEHICLES = {
  BIKE: { label: 'Bike', min: 1, max: 50, hint: 'Up to 50 kg' },
  MINI_TRUCK: { label: 'Mini truck', min: 51, max: 500, hint: '51 to 500 kg' },
  PICKUP_TRUCK: { label: 'Pickup truck', min: 500, max: undefined, hint: '500 kg or more' }
};

function normalizePhoneDigits(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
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
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const vehicle = VEHICLES[form.vehicleType];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const phone = normalizePhoneDigits(form.phoneLocal);
    if (phone.length !== 10) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }

    const payload = { name: form.name, email: form.email, password: form.password, role: form.role, phone };
    if (form.role === 'DRIVER') {
      payload.vehicleType = form.vehicleType;
      payload.capacityKg = Number(form.capacityKg);
    }

    setSubmitting(true);
    try {
      await registerRequest(payload);
      navigate('/login', { state: { registered: true, email: form.email } });
    } catch (err) {
      setError(errorMessage(err, 'Registration failed'));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create an account" subtitle="Book transport for your goods, or earn by delivering them.">
      <Alert className="mt-5">{error}</Alert>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <fieldset>
          <legend className="label">I want to</legend>
          <div className="grid grid-cols-2 gap-3">
            {[
              ['CUSTOMER', 'Send goods'],
              ['DRIVER', 'Drive and deliver']
            ].map(([role, label]) => (
              <button
                key={role}
                type="button"
                aria-pressed={form.role === role}
                onClick={() => setForm((p) => ({ ...p, role }))}
                className="choice heading text-center text-sm"
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="name" className="label">
            Full name
          </label>
          <input id="name" name="name" autoComplete="name" maxLength={100} value={form.name} onChange={handleChange} className="input" required />
        </div>
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            name="email"
            autoComplete="email"
            maxLength={150}
            value={form.email}
            onChange={handleChange}
            placeholder="name@company.com"
            className="input"
            required
          />
        </div>
        <div>
          <label htmlFor="phoneLocal" className="label">
            Mobile number
          </label>
          <div className="flex gap-2">
            <span className="input !w-auto shrink-0">+91</span>
            <input
              id="phoneLocal"
              name="phoneLocal"
              type="tel"
              autoComplete="tel"
              value={form.phoneLocal}
              onChange={handleChange}
              placeholder="9876543210"
              className="input min-w-0"
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            value={form.password}
            onChange={handleChange}
            required
          />
          <p className="muted mt-1">At least 8 characters.</p>
        </div>

        {form.role === 'DRIVER' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vehicleType" className="label">
                Vehicle
              </label>
              <select id="vehicleType" name="vehicleType" value={form.vehicleType} onChange={handleChange} className="input">
                {Object.entries(VEHICLES).map(([value, v]) => (
                  <option key={value} value={value}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="capacityKg" className="label">
                Capacity (kg)
              </label>
              <input
                id="capacityKg"
                type="number"
                name="capacityKg"
                min={vehicle.min}
                max={vehicle.max}
                value={form.capacityKg}
                onChange={handleChange}
                className="input"
                required
              />
              <p className="muted mt-1">{vehicle.hint}</p>
            </div>
          </div>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="muted mt-6 text-center">
        Already have an account?{' '}
        <Link to="/login" className="link">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
