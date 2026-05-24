import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { ServiceRequest } from '../types';

const ServiceRequestPage: React.FC = () => {
  const { categories, workers, user, addBooking } = useAppContext();
  const [searchParams] = useSearchParams();
  const preselectedCategory = searchParams.get('category') || '';
  const preselectedWorkerId = searchParams.get('worker') || '';
  const preselectedWorker = workers.find((w) => w.id === preselectedWorkerId);

  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<ServiceRequest>({
    customerName: '',
    phone: '',
    email: '',
    category: preselectedCategory,
    description: '',
    address: '',
    preferredDate: '',
    preferredTime: '',
    urgency: 'medium',
    budget: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const [confirmationWorker, setConfirmationWorker] = useState<string>('');

  // Auto-fill customer details when user is logged in
  useEffect(() => {
    if (user && user.role === 'customer') {
      setIsLoading(true);
      // Simulate slight delay to show loading state
      const timer = setTimeout(() => {
        setForm((prev) => ({
          ...prev,
          customerName: user.name || '',
          phone: user.phone || '',
          email: user.email || '',
        }));
        setIsLoading(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const booking = addBooking(form, preselectedWorkerId || undefined);
    if (booking) {
      setConfirmationWorker(booking.workerName);
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="card max-w-md text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <svg className="h-10 w-10 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="mt-6 text-2xl font-bold text-slate-900">Request Submitted!</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Your booking request has been sent successfully. {confirmationWorker}
            {confirmationWorker ? ' will review it and respond shortly.' : 'We will match you with the best available professional.'}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            You will receive an update on the phone number you provided.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/dashboard/customer" className="btn-primary">
              View Dashboard
            </Link>
            <Link to="/" className="btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Book a Service</h1>
              <p className="mt-2 text-base text-slate-500">
                {preselectedWorker
                  ? `Submit a request to ${preselectedWorker.name}`
                  : 'Tell us what you need and we will connect you with the right professional'}
              </p>
            </div>
            {user && user.role === 'customer' && (
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-lg" />
                <div className="text-sm">
                  <p className="font-medium text-slate-900">{user.name}</p>
                  <p className="text-slate-500">{user.email}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        {preselectedWorker && (
          <div className="card mb-8 flex items-center gap-4 !border-brand-200 !bg-brand-50/50">
            <img
              src={preselectedWorker.avatar}
              alt={preselectedWorker.name}
              className="h-14 w-14 rounded-xl bg-white object-cover shadow-sm"
            />
            <div>
              <p className="text-sm text-brand-600 font-medium">Requesting service from</p>
              <p className="text-lg font-semibold text-slate-900">{preselectedWorker.name}</p>
              <p className="text-sm text-slate-500 capitalize">
                {preselectedWorker.category.replace('-', ' ')} • ₹{preselectedWorker.hourlyRate}/hr
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Your Information</h2>
            <p className="mt-1 text-sm text-slate-500">We will use this to send you booking updates</p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Full Name *</label>
                <input
                  type="text"
                  name="customerName"
                  value={form.customerName}
                  onChange={handleChange}
                  required
                  placeholder="Enter your name"
                  className="input-field mt-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="+91 98765 43210"
                  className="input-field mt-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  className="input-field mt-2"
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Service Details</h2>
            <p className="mt-1 text-sm text-slate-500">Describe what work you need done</p>

            <div className="mt-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700">Service Category *</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="input-field mt-2"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Describe the Work *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Please describe what you need done in detail..."
                  className="input-field mt-2 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Service Address *</label>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  placeholder="Full address where the work needs to be done"
                  className="input-field mt-2"
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900">Schedule & Budget</h2>
            <p className="mt-1 text-sm text-slate-500">When do you need the work done?</p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Preferred Date *</label>
                <input
                  type="date"
                  name="preferredDate"
                  value={form.preferredDate}
                  onChange={handleChange}
                  required
                  className="input-field mt-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Preferred Time *</label>
                <select
                  name="preferredTime"
                  value={form.preferredTime}
                  onChange={handleChange}
                  required
                  className="input-field mt-2"
                >
                  <option value="">Select time slot</option>
                  <option value="morning">Morning (8 AM - 12 PM)</option>
                  <option value="afternoon">Afternoon (12 PM - 4 PM)</option>
                  <option value="evening">Evening (4 PM - 8 PM)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Urgency Level</label>
                <div className="mt-3 flex gap-3">
                  {(['low', 'medium', 'high'] as const).map((level) => (
                    <label
                      key={level}
                      className={`flex-1 cursor-pointer rounded-xl border-2 py-3 text-center text-sm font-medium transition-all ${
                        form.urgency === level
                          ? level === 'high'
                            ? 'border-red-500 bg-red-50 text-red-700'
                            : level === 'medium'
                            ? 'border-amber-500 bg-amber-50 text-amber-700'
                            : 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="urgency"
                        value={level}
                        checked={form.urgency === level}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Budget (₹)</label>
                <input
                  type="text"
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  placeholder="Your estimated budget"
                  className="input-field mt-2"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:justify-end">
            <Link to="/" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn-primary !py-3.5 !px-10">
              Submit Request
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ServiceRequestPage;
