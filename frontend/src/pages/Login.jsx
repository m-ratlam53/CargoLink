import React, { useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { loginRequest } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { errorMessage } from '../utils/cargoDisplay';

const HOME_BY_ROLE = { CUSTOMER: '/book', DRIVER: '/driver', ADMIN: '/admin' };

const Login = () => {
  const { token, role, login } = useAuth();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(state?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [showForgot, setShowForgot] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Also covers the moment right after a successful login
  if (token) return <Navigate to={HOME_BY_ROLE[role] || '/'} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      login(await loginRequest(email.trim(), password));
    } catch (err) {
      setError(errorMessage(err, 'Login failed'));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Log in" subtitle="Welcome back. Enter your details to continue.">
      <div className="mt-5 space-y-3 empty:hidden">
        <Alert>{error}</Alert>
        {!error && state?.registered && <Alert tone="success">Account created. You can log in now.</Alert>}
        {!error && params.get('expired') && <Alert tone="info">Your session has expired. Please log in again.</Alert>}
        {showForgot && (
          <Alert tone="info">Password reset isn&apos;t available online. Ask your administrator to reset it for you.</Alert>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="input"
            required
          />
        </div>
        <div>
          <div className="flex justify-between">
            <label htmlFor="password" className="label">
              Password
            </label>
            <button type="button" className="link mb-1.5 text-sm" onClick={() => setShowForgot(true)}>
              Forgot password?
            </button>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="muted mt-6 text-center">
        New to CargoLink?{' '}
        <Link to="/register" className="link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
