import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const AuthPage: React.FC = () => {
  const { role } = useParams<{ role: string }>();
  const authRole = role === 'worker' ? 'worker' : 'customer';
  const location = useLocation();
  const navigate = useNavigate();
  const { user, pendingLogin, authError, loginStart, verifyOtp } = useAppContext();

  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'identifier' | 'otp'>('identifier');

  const fromLocation = (location.state as any)?.from?.pathname || `/${authRole === 'worker' ? 'dashboard/worker' : 'dashboard/customer'}`;

  useEffect(() => {
    if (user) {
      navigate(fromLocation, { replace: true });
    }
  }, [user, fromLocation, navigate]);

  useEffect(() => {
    if (pendingLogin && pendingLogin.role === authRole) {
      setStep('otp');
    }
  }, [pendingLogin, authRole]);

  const title = 'Worker Login';
  const alternativePath = '/login/customer';
  const alternativeLabel = 'Customer login';

  const handleSendOtp = (event: React.FormEvent) => {
    event.preventDefault();
    const success = loginStart(authRole, identifier);
    if (success) {
      setOtp('');
      setStep('otp');
    }
  };

  const handleVerifyOtp = (event: React.FormEvent) => {
    event.preventDefault();
    const success = verifyOtp(otp);
    if (success) {
      navigate(fromLocation, { replace: true });
    }
  };

  const otpHint = useMemo(() => {
    return pendingLogin?.otp ? `Demo OTP: ${pendingLogin.otp}` : 'Enter the one-time code sent to your email or phone.';
  }, [pendingLogin]);

  if (authRole === 'customer') {
    return <Navigate to="/login/customer" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-20">
      <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
        <div className="card space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Secure access</p>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">{title}</h1>
            <p className="mt-2 text-sm text-slate-500">
              {authRole === 'worker'
                ? 'Log in with the phone number or email registered as a worker.'
                : 'Enter your email or phone number to receive a secure OTP and continue booking.'}
            </p>
          </div>

          {step === 'identifier' && (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <label className="block text-sm font-medium text-slate-700">Email or Phone</label>
              <input
                type="text"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="you@example.com or +91 98765 43210"
                className="input-field w-full"
              />
              {authError && <p className="text-sm text-red-600">{authError}</p>}
              <button type="submit" className="btn-primary w-full !py-3.5">
                Send OTP
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                {otpHint}
              </div>
              <label className="block text-sm font-medium text-slate-700">OTP Code</label>
              <input
                type="text"
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
                placeholder="123456"
                className="input-field w-full"
              />
              {authError && <p className="text-sm text-red-600">{authError}</p>}
              <button type="submit" className="btn-primary w-full !py-3.5">
                Verify & Continue
              </button>
              <button
                type="button"
                onClick={() => setStep('identifier')}
                className="btn-secondary w-full !py-3.5"
              >
                Use a different number
              </button>
            </form>
          )}

          <div className="border-t border-slate-200 pt-4 text-sm text-slate-500">
            <p>
              Want to sign in as a {authRole === 'worker' ? 'customer' : 'worker'}?{' '}
              <Link to={alternativePath} className="font-semibold text-brand-600 hover:text-brand-700">
                {alternativeLabel}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
