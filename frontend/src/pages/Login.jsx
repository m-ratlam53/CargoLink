import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginRequest } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import CargoLogo from '../components/CargoLogo';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [forgotHint, setForgotHint] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const data = await loginRequest(email, password);
      login(data);
      if (data.role === 'CUSTOMER') navigate('/book');
      else if (data.role === 'DRIVER') navigate('/driver');
      else if (data.role === 'ADMIN') navigate('/admin');
      else navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(typeof msg === 'string' ? msg : 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9fa] px-6 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-10 text-center">
          <CargoLogo to="/" className="font-display text-3xl" />
          <p className="mt-2 text-sm text-stone-600">Precision Logistics Console</p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-8 shadow-stitch md:p-10">
          <h2 className="text-2xl font-bold text-navy">Login</h2>
          <p className="mt-1 text-sm text-stone-500">Enter your credentials to access your dashboard.</p>

          {forgotHint && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              {forgotHint}
            </div>
          )}
          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Email address</label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">✉</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-lg border border-transparent bg-surface-input py-3 pl-10 pr-3 text-sm text-navy placeholder:text-stone-400 focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/20"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Password</label>
                <button
                  type="button"
                  className="text-xs font-medium text-brand hover:underline"
                  onClick={() => {
                    setForgotHint(
                      'Self-service password reset is not enabled. Ask your administrator to reset your account or re-register with a new email.'
                    );
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-transparent bg-surface-input py-3 pl-10 pr-10 text-sm text-navy placeholder:text-stone-400 focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/20"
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

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-dark py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-brand"
            >
              Sign In <span aria-hidden>→</span>
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-200" />
            </div>
          </div>

          <p className="text-center text-sm text-stone-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-brand hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
