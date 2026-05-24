import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const WorkerRegisterPage: React.FC = () => {
  const {
    user,
    categories,
    authError,
    pendingRegistration,
    registerWorkerStart,
    verifyRegistrationOtp,
  } = useAppContext();
  const navigate = useNavigate();

  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [category, setCategory] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (user && user.role === 'worker') {
      navigate('/dashboard/worker', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (pendingRegistration) {
      setStep('otp');
    }
  }, [pendingRegistration]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const success = registerWorkerStart({
      name,
      email,
      phone,
      password,
      category,
      skills,
      experience,
      hourlyRate,
      location,
      bio,
    });
    if (success) {
      setOtp('');
      setStep('otp');
    }
  };

  const handleVerifyOtp = (event: React.FormEvent) => {
    event.preventDefault();
    const success = verifyRegistrationOtp(otp);
    if (success) {
      navigate('/dashboard/worker', { replace: true });
    }
  };

  const otpHint = useMemo(() => {
    return pendingRegistration?.otp
      ? `Demo OTP: ${pendingRegistration.otp}`
      : 'Enter the one-time code sent to your email or phone to complete registration.';
  }, [pendingRegistration]);

  return (
    <div className="min-h-screen bg-slate-50/50 py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="card space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Worker registration</p>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Create your worker account</h1>
            <p className="mt-2 text-sm text-slate-500">
              Register with your real details, verify with OTP, and get listed only after successful verification.
            </p>
          </div>

          {step === 'details' && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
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
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="space-y-2 text-sm text-slate-700">
                  <span>Phone</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+91 98765 43210"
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
              </div>

              <label className="space-y-2 text-sm text-slate-700">
                <span>Service type</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="input-field w-full"
                  required
                >
                  <option value="">Select a service</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="space-y-2 text-sm text-slate-700">
                  <span>Hourly rate</span>
                  <input
                    type="number"
                    value={hourlyRate}
                    onChange={(event) => setHourlyRate(event.target.value)}
                    placeholder="₹ per hour"
                    className="input-field w-full"
                    required
                  />
                </label>
                <label className="space-y-2 text-sm text-slate-700">
                  <span>Experience (years)</span>
                  <input
                    type="number"
                    value={experience}
                    onChange={(event) => setExperience(event.target.value)}
                    placeholder="e.g. 5"
                    className="input-field w-full"
                    required
                  />
                </label>
              </div>

              <label className="space-y-2 text-sm text-slate-700">
                <span>Location</span>
                <input
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="City or area"
                  className="input-field w-full"
                  required
                />
              </label>

              <label className="space-y-2 text-sm text-slate-700">
                <span>Skills</span>
                <input
                  type="text"
                  value={skills}
                  onChange={(event) => setSkills(event.target.value)}
                  placeholder="Plumbing, Leak repair, Drain cleaning"
                  className="input-field w-full"
                  required
                />
              </label>

              <label className="space-y-2 text-sm text-slate-700">
                <span>Short description</span>
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder="Describe your expertise and services"
                  rows={4}
                  className="input-field w-full resize-none"
                  required
                />
              </label>

              {authError && <p className="text-sm text-red-600">{authError}</p>}

              <button type="submit" className="btn-primary w-full !py-3.5">
                Continue to OTP verification
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                {otpHint}
              </div>

              <label className="space-y-2 text-sm text-slate-700">
                <span>OTP Code</span>
                <input
                  type="text"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value)}
                  placeholder="123456"
                  className="input-field w-full"
                  required
                />
              </label>

              {authError && <p className="text-sm text-red-600">{authError}</p>}

              <button type="submit" className="btn-primary w-full !py-3.5">
                Verify and create account
              </button>
              <button
                type="button"
                onClick={() => setStep('details')}
                className="btn-secondary w-full !py-3.5"
              >
                Back to registration details
              </button>
            </form>
          )}

          <div className="border-t border-slate-200 pt-4 text-sm text-slate-500">
            <p>
              Already registered?{' '}
              <Link to="/login/worker" className="font-semibold text-brand-600 hover:text-brand-700">
                Worker login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerRegisterPage;
