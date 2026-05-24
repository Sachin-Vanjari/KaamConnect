import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 shadow-lg shadow-brand-500/25">
                <span className="text-lg font-bold text-white">K</span>
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Kaam<span className="text-brand-600">Connect</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Connecting you with trusted local professionals for all your home service needs. Quality work, fair prices, guaranteed satisfaction.
            </p>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Services</h4>
            <ul className="mt-4 space-y-3">
              {['Electrician', 'Plumber', 'Carpenter', 'Painter', 'House Cleaner', 'AC Repair'].map((s) => (
                <li key={s}>
                  <Link to="/workers" className="text-sm text-slate-500 transition-colors hover:text-brand-600">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Company</h4>
            <ul className="mt-4 space-y-3">
              {['About Us', 'How It Works', 'Careers', 'Blog', 'Press'].map((s) => (
                <li key={s}>
                  <span className="text-sm text-slate-500 transition-colors hover:text-brand-600 cursor-pointer">
                    {s}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Support</h4>
            <ul className="mt-4 space-y-3">
              {['Help Center', 'Safety', 'Terms of Service', 'Privacy Policy', 'Contact Us'].map((s) => (
                <li key={s}>
                  <span className="text-sm text-slate-500 transition-colors hover:text-brand-600 cursor-pointer">
                    {s}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row">
          <p className="text-sm text-slate-400">
            © 2026 KaamConnect. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {['Twitter', 'LinkedIn', 'Instagram'].map((social) => (
              <span
                key={social}
                className="text-sm font-medium text-slate-400 transition-colors hover:text-brand-600 cursor-pointer"
              >
                {social}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
