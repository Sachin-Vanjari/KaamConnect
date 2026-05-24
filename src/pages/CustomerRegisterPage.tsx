import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const CustomerRegisterPage: React.FC = () => {
  const { user, authError, registerCustomer } = useAppContext();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (user && user.role === 'customer') {
      navigate('/dashboard/customer', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const success = registerCustomer({ name, email, password });
    if (success) {
      navigate('/dashboard/customer', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 py-20">
      <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
        <div className="card space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Customer signup</p>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Create your customer account</h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign up with your name, email, and password. Your profile details will appear in the customer dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="space-y-2 text-sm text-slate-700">
              <span>Name</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your full name"
                className="input-field w-full"
                required
              />
            </label>

            <label className="space-y-2 text-sm text-slate-700">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="input-field w-full"
                required
              />
            </label>

            <label className="space-y-2 text-sm text-slate-700">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 8 characters"
                className="input-field w-full"
                required
              />
            </label>

            {authError && <p className="text-sm text-red-600">{authError}</p>}

            <button type="submit" className="btn-primary w-full !py-3.5">
              Create account
            </button>
          </form>

          <div className="border-t border-slate-200 pt-4 text-sm text-slate-500">
            <p>
              Already registered?{' '}
              <Link to="/login/customer" className="font-semibold text-brand-600 hover:text-brand-700">
                Customer login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerRegisterPage;
