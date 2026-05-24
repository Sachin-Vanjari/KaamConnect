import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAppContext();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/workers', label: 'Find Workers' },
    { to: '/request', label: 'Book Service' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between lg:h-18">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 shadow-lg shadow-brand-500/25 transition-transform group-hover:scale-105">
              <span className="text-lg font-bold text-white">K</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Kaam<span className="text-brand-600">Connect</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive(link.to)
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <span className="rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-700">
                  {user.role === 'customer' ? 'Customer' : 'Worker'}: {user.name}
                </span>
                <Link
                  to={user.role === 'worker' ? '/dashboard/worker' : '/dashboard/customer'}
                  className="btn-ghost text-xs"
                >
                  Dashboard
                </Link>
                <button onClick={logout} className="btn-secondary !py-2.5 !px-4 !text-xs">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login/customer" className="btn-ghost text-xs">
                  Customer Login
                </Link>
                <Link to="/register/customer" className="btn-ghost text-xs">
                  Customer Signup
                </Link>
                <Link to="/login/worker" className="btn-ghost text-xs">
                  Worker Login
                </Link>
                <Link to="/register/worker" className="btn-secondary !py-2.5 !px-4 !text-xs">
                  Worker Signup
                </Link>
              </>
            )}
            <Link to="/request" className="btn-primary !py-2.5 !px-5 !text-xs">
              Get Started
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-slate-100 pb-4 pt-2 md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive(link.to)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link
                    to={user.role === 'worker' ? '/dashboard/worker' : '/dashboard/customer'}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login/customer"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Customer Login
                  </Link>
                  <Link
                    to="/register/customer"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Customer Signup
                  </Link>
                  <Link
                    to="/login/worker"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Worker Login
                  </Link>
                  <Link
                    to="/register/worker"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Worker Signup
                  </Link>
                </>
              )}
              <div className="mt-2 px-4">
                <Link
                  to="/request"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full !text-xs"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
