import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Booking, PaymentRecord } from '../types';
import PaymentModal from '../components/PaymentModal';

const statusConfig: Record<Booking['status'], { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending', color: 'text-amber-700', bg: 'bg-amber-100' },
  confirmed: { label: 'Confirmed', color: 'text-blue-700', bg: 'bg-blue-100' },
  in_progress: { label: 'In Progress', color: 'text-brand-700', bg: 'bg-brand-100' },
  completed_pending_payment: { label: 'Awaiting Payment', color: 'text-orange-700', bg: 'bg-orange-100' },
  completed: { label: 'Paid', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  cancelled: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-100' },
};

const CustomerDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [feedbackForms, setFeedbackForms] = useState<Record<string, { rating: number; comment: string }>>({});
  const [issueRaised, setIssueRaised] = useState<Record<string, boolean>>({});
  const [paymentModal, setPaymentModal] = useState<{ isOpen: boolean; bookingId: string | null }>({ isOpen: false, bookingId: null });
  const { user, bookings, customers, updateBookingStatus, addBookingReview } = useAppContext();

  const currentCustomer = useMemo(
    () => customers.find((customer) => customer.id === user?.id),
    [customers, user?.id],
  );

  const customerBookings = useMemo(
    () => bookings.filter((booking) => booking.customerId === user?.id),
    [bookings, user?.id],
  );

  const filteredBookings = useMemo(() => {
    return customerBookings.filter((b) => {
      if (activeTab === 'upcoming')
        return ['pending', 'confirmed', 'in_progress', 'completed_pending_payment'].includes(b.status);
      if (activeTab === 'completed') return b.status === 'completed';
      return true;
    });
  }, [activeTab, customerBookings]);

  const totalSpent = useMemo(
    () => customerBookings.filter((b) => b.status === 'completed').reduce((sum, b) => sum + b.amount, 0),
    [customerBookings],
  );

  const notifications = useMemo(
    () =>
      [...customerBookings]
        .sort((a, b) => Number(new Date(b.lastUpdate || '')) - Number(new Date(a.lastUpdate || '')))
        .slice(0, 2),
    [customerBookings],
  );

  return (
    <>
      <div className="min-h-screen bg-slate-50/50">
        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">My Dashboard</h1>
                <p className="mt-2 text-base text-slate-500">Welcome, {user?.name || 'Guest'}! Manage your bookings and service requests</p>
              </div>
              <Link to="/request" className="btn-primary flex-shrink-0">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                New Booking
              </Link>
            </div>

            {user && user.role === 'customer' && (
              <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={currentCustomer?.avatar || user.avatar}
                      alt={user.name}
                      className="h-16 w-16 rounded-2xl bg-white object-cover ring-4 ring-white"
                    />
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">Customer profile</p>
                      <h2 className="mt-1 text-2xl font-bold text-slate-900">{currentCustomer?.name || user.name}</h2>
                      <p className="mt-1 text-sm text-slate-500">Your signup details are saved here for quick reference.</p>
                    </div>
                  </div>
                  <div className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
                    Account active
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
                    <p className="text-sm text-slate-600">Full Name</p>
                    <p className="mt-1 font-semibold text-slate-900">{currentCustomer?.name || user.name}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
                    <p className="text-sm text-slate-600">Email</p>
                    <p className="mt-1 truncate font-semibold text-slate-900">{currentCustomer?.email || user.email}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
                    <p className="text-sm text-slate-600">Customer ID</p>
                    <p className="mt-1 font-semibold text-slate-900">{currentCustomer?.id || user.id}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
                    <p className="text-sm text-slate-600">Password</p>
                    <p className="mt-1 font-semibold text-slate-900">Set securely during signup</p>
                  </div>
                </div>

                {currentCustomer?.registeredAt && (
                  <p className="mt-4 text-sm text-slate-500">
                    Joined on {new Date(currentCustomer.registeredAt).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Total Bookings',
              value: customerBookings.length,
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              ),
              color: 'bg-brand-50 text-brand-600',
            },
            {
              label: 'Upcoming',
              value: customerBookings.filter((b) => ['pending', 'confirmed', 'in_progress', 'completed_pending_payment'].includes(b.status)).length,
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              color: 'bg-amber-50 text-amber-600',
            },
            {
              label: 'Completed',
              value: customerBookings.filter((b) => b.status === 'completed').length,
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              color: 'bg-emerald-50 text-emerald-600',
            },
            {
              label: 'Total Spent',
              value: `₹${totalSpent.toLocaleString()}`,
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              color: 'bg-purple-50 text-purple-600',
            },
          ].map((stat) => (
            <div key={stat.label} className="card flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-sm text-slate-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {notifications.length > 0 && (
          <div className="mt-8 space-y-3">
            <div className="rounded-3xl bg-slate-950/95 p-6 text-white shadow-xl shadow-slate-200/5">
              <h2 className="text-lg font-semibold text-white">Latest updates</h2>
              <div className="mt-4 space-y-3">
                {notifications.map((booking) => (
                  <div key={booking.id} className="rounded-2xl bg-slate-900/80 p-4">
                    <p className="text-sm font-semibold text-slate-200">
                      {booking.workerName} has{' '}
                    {booking.status === 'confirmed'
                      ? 'confirmed'
                      : booking.status === 'cancelled'
                      ? 'cancelled'
                      : booking.status === 'completed_pending_payment'
                      ? 'marked the service complete and is awaiting payment'
                      : booking.status === 'completed'
                      ? 'completed and received payment'
                      : booking.status === 'in_progress'
                      ? 'started working on'
                      : 'updated'} your booking.
                    </p>
                    <p className="mt-1 text-sm text-slate-400">{booking.category} on {booking.date} at {booking.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex gap-1 border-b border-slate-200">
          {([
            { key: 'all', label: 'All Bookings' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'completed', label: 'Completed' },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-3 text-sm font-medium transition-all border-b-2 -mb-px ${
                activeTab === tab.key
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {filteredBookings.length > 0 ? (
            filteredBookings.map((booking) => (
              <div key={booking.id} className="card">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={booking.workerAvatar}
                      alt={booking.workerName}
                      className="h-12 w-12 rounded-xl bg-slate-100 object-cover"
                    />
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">{booking.workerName}</h3>
                      <p className="text-sm text-slate-500">{booking.category}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {booking.date}
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {booking.time}
                    </div>
                    <span className="font-semibold text-slate-900">₹{booking.amount.toLocaleString()}</span>
                    <span className={`badge ${statusConfig[booking.status].bg} ${statusConfig[booking.status].color}`}>
                      {statusConfig[booking.status].label}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-4">
                  <div className="flex items-center gap-1.5 text-sm text-slate-400">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {booking.address}
                  </div>

                  {booking.status === 'completed_pending_payment' && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-sm text-slate-500">
                        Your worker marked this job complete. Please confirm and pay to wrap it up.
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setPaymentModal({ isOpen: true, bookingId: booking.id })}
                          className="rounded-lg bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-200 transition-colors"
                        >
                          💳 Pay Now
                        </button>
                        <button
                          onClick={() => setIssueRaised((current) => ({ ...current, [booking.id]: true }))}
                          className="rounded-lg bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
                        >
                          Raise Issue
                        </button>
                      </div>
                    </div>
                  )}

                  {issueRaised[booking.id] && (
                    <div className="rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700">
                      Thanks for reporting this. We will review the issue and follow up shortly.
                    </div>
                  )}

                  {booking.status === 'completed' && booking.paymentRecord && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                      <p className="font-semibold">✓ Payment Completed</p>
                      <p className="mt-1 text-xs">Mode: <span className="capitalize font-semibold">{booking.paymentRecord.paymentMode}</span> • {new Date(booking.paymentRecord.paymentDate).toLocaleDateString()}</p>
                      {booking.paymentRecord.transactionId && (
                        <p className="mt-1 text-xs">Ref: {booking.paymentRecord.transactionId}</p>
                      )}
                    </div>
                  )}

                  {booking.status === 'completed' && !booking.paymentRecord && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                      <p className="font-semibold">Payment Status</p>
                      <p className="mt-1">Payment marked as complete</p>
                    </div>
                  )}
                  {booking.status === 'completed' && (
                    <div className="rounded-3xl border border-slate-200 bg-white p-4">
                      <h4 className="text-sm font-semibold text-slate-900">Leave feedback</h4>
                      <p className="mt-1 text-sm text-slate-500">Share your experience after payment.</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-[120px_1fr]">
                        <label className="block text-sm font-medium text-slate-700">Rating</label>
                        <select
                          value={feedbackForms[booking.id]?.rating ?? 5}
                          onChange={(event) =>
                            setFeedbackForms((current) => ({
                              ...current,
                              [booking.id]: {
                                rating: Number(event.target.value),
                                comment: current[booking.id]?.comment ?? '',
                              },
                            }))
                          }
                          className="input-field w-full"
                        >
                          {[5, 4, 3, 2, 1].map((star) => (
                            <option key={star} value={star}>
                              {star} stars
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="mt-3 grid gap-3 sm:grid-cols-[120px_1fr]">
                        <label className="block text-sm font-medium text-slate-700">Comment</label>
                        <textarea
                          value={feedbackForms[booking.id]?.comment ?? ''}
                          onChange={(event) =>
                            setFeedbackForms((current) => ({
                              ...current,
                              [booking.id]: {
                                rating: current[booking.id]?.rating ?? 5,
                                comment: event.target.value,
                              },
                            }))
                          }
                          rows={3}
                          className="input-field w-full resize-none"
                        />
                      </div>
                      <div className="mt-4 flex justify-end">
                        <button
                          onClick={() => {
                            const feedback = feedbackForms[booking.id] || { rating: 5, comment: '' };
                            addBookingReview(booking.id, feedback.rating, feedback.comment.trim() || 'Great service.');
                            setFeedbackForms((current) => ({
                              ...current,
                              [booking.id]: { rating: feedback.rating, comment: feedback.comment },
                            }));
                          }}
                          className="btn-primary"
                        >
                          Submit feedback
                        </button>
                      </div>
                    </div>
                  )}

                  {booking.status === 'completed' && booking.customerReview && (
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      <p className="font-semibold text-slate-900">Feedback submitted</p>
                      <p className="mt-1">You rated this service {booking.customerReview.rating} stars.</p>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="card py-16 text-center">
              <p className="text-lg font-semibold text-slate-900">No bookings found</p>
              <p className="mt-2 text-sm text-slate-500">
                {activeTab === 'upcoming'
                  ? "You don't have any upcoming bookings."
                  : "You haven't completed any bookings yet."}
              </p>
              <Link to="/request" className="btn-primary mt-6 inline-flex">
                Book a Service
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>

    {paymentModal.isOpen && paymentModal.bookingId && (() => {
      const booking = bookings.find((b) => b.id === paymentModal.bookingId);
      if (!booking) return null;
      return (
        <PaymentModal
          isOpen={paymentModal.isOpen}
          bookingId={booking.id}
          customerId={booking.customerId}
          customerName={booking.customerName}
          workerId={booking.workerId}
          workerName={booking.workerName}
          amount={booking.amount}
          onClose={() => setPaymentModal({ isOpen: false, bookingId: null })}
          onPaymentSuccess={(payment: PaymentRecord) => {
            // Update booking status to completed
            updateBookingStatus(booking.id, 'completed');
            // Close modal
            setTimeout(() => {
              setPaymentModal({ isOpen: false, bookingId: null });
            }, 500);
          }}
        />
      );
    })()}
    </>
  );
};

export default CustomerDashboard;
