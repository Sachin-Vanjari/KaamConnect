import React, { useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Booking } from '../types';

const statusConfig: Record<Booking['status'], { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending', color: 'text-amber-700', bg: 'bg-amber-100' },
  confirmed: { label: 'Confirmed', color: 'text-blue-700', bg: 'bg-blue-100' },
  in_progress: { label: 'In Progress', color: 'text-brand-700', bg: 'bg-brand-100' },
  completed_pending_payment: { label: 'Awaiting Payment', color: 'text-orange-700', bg: 'bg-orange-100' },
  completed: { label: 'Completed', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  cancelled: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-100' },
};

const WorkerDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'requests' | 'profile'>('overview');
  const [acceptingRequestId, setAcceptingRequestId] = useState<string | null>(null);
  const [acceptanceMessage, setAcceptanceMessage] = useState<{ id: string; success: boolean; message: string } | null>(null);
  
  const { user, bookings, updateBookingStatus, getPendingRequestsForWorker, acceptServiceRequest } = useAppContext();

  const workerBookings = useMemo(
    () => bookings.filter((booking) => booking.workerId === user?.id),
    [bookings, user?.id],
  );

  const pendingRequests = useMemo(
    () => (user ? getPendingRequestsForWorker(user.id) : []),
    [bookings, user?.id],
  );

  const earnings = useMemo(
    () => workerBookings.filter((b) => b.status === 'completed').reduce((sum, b) => sum + b.amount, 0),
    [workerBookings],
  );

  const pendingCount = useMemo(
    () => workerBookings.filter((b) => b.status === 'pending').length,
    [workerBookings],
  );

  const activeCount = useMemo(
    () => workerBookings.filter((b) => ['confirmed', 'in_progress', 'completed_pending_payment'].includes(b.status)).length,
    [workerBookings],
  );

  const handleStatusChange = (bookingId: string, status: Booking['status']) => {
    updateBookingStatus(bookingId, status);
  };

  const handleAcceptRequest = async (bookingId: string) => {
    if (!user) return;
    
    setAcceptingRequestId(bookingId);
    // Simulate async operation for race condition simulation
    setTimeout(() => {
      const success = acceptServiceRequest(bookingId, user.id);
      setAcceptingRequestId(null);
      setAcceptanceMessage({
        id: bookingId,
        success,
        message: success 
          ? '✓ Request accepted! Customer and worker details updated.'
          : '⚠ Another worker accepted this request. Refreshing available requests...',
      });
      // Clear message after 3 seconds
      setTimeout(() => setAcceptanceMessage(null), 3000);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <img
                src={user?.avatar}
                alt={user?.name}
                className="h-16 w-16 rounded-2xl bg-slate-100 shadow-sm ring-2 ring-white"
              />
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back, {user?.name}!</h1>
                <p className="mt-0.5 text-sm text-slate-500">{user?.email} • {user?.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="badge-success">
                <span className="mr-1.5 h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Online
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'This Month Earnings',
              value: `₹${earnings.toLocaleString()}`,
              change: '+12.5%',
              positive: true,
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              color: 'bg-emerald-50 text-emerald-600',
            },
            {
              label: 'Pending Requests',
              value: pendingCount,
              change: 'Needs action',
              positive: false,
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              ),
              color: 'bg-amber-50 text-amber-600',
            },
            {
              label: 'Active Jobs',
              value: activeCount,
              change: 'In progress',
              positive: true,
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              ),
              color: 'bg-brand-50 text-brand-600',
            },
            {
              label: 'Current Role',
              value: 'Worker',
              change: 'Live requests',
              positive: true,
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 11V7a4 4 0 018 0v4m-6 8h2m-8-8h2m-3 4h10" />
                </svg>
              ),
              color: 'bg-slate-50 text-slate-600',
            },
          ].map((stat) => (
            <div key={stat.label} className="card">
              <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                  {stat.icon}
                </div>
                <span className={`text-xs font-medium ${stat.positive ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {stat.change}
                </span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="mt-0.5 text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-1 border-b border-slate-200">
          {([
            { key: 'overview', label: 'Overview' },
            { key: 'requests', label: 'Available Requests' },
            { key: 'jobs', label: 'My Jobs' },
            { key: 'profile', label: 'Profile' },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-3 text-sm font-medium transition-all border-b-2 -mb-px relative ${
                activeTab === tab.key
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
              {tab.key === 'requests' && pendingRequests.length > 0 && (
                <span className="ml-2 inline-flex items-center justify-center h-5 w-5 rounded-full bg-amber-500 text-xs font-bold text-white">
                  {pendingRequests.length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">Recent Jobs</h3>
              {workerBookings.length > 0 ? (
                workerBookings.map((booking) => (
                  <div key={booking.id} className="card">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <img
                          src={booking.workerAvatar}
                          alt={booking.workerName}
                          className="h-12 w-12 rounded-xl bg-slate-100 object-cover"
                        />
                        <div>
                          <h4 className="text-base font-semibold text-slate-900">{booking.customerName}</h4>
                          <p className="text-sm text-slate-500">{booking.category}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {booking.date} at {booking.time}
                        </div>
                        <span className="font-semibold text-slate-900">₹{booking.amount.toLocaleString()}</span>
                        <span className={`badge ${statusConfig[booking.status].bg} ${statusConfig[booking.status].color}`}>
                          {statusConfig[booking.status].label}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {booking.address}
                      </div>
                      {booking.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusChange(booking.id, 'confirmed')}
                            className="rounded-lg bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-200 transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleStatusChange(booking.id, 'cancelled')}
                            className="rounded-lg bg-red-100 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-200 transition-colors"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                      {booking.status === 'confirmed' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusChange(booking.id, 'in_progress')}
                            className="rounded-lg bg-brand-100 px-4 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-200 transition-colors"
                          >
                            Start Work
                          </button>
                        </div>
                      )}
                      {booking.status === 'in_progress' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusChange(booking.id, 'completed_pending_payment')}
                            className="rounded-lg bg-orange-100 px-4 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-200 transition-colors"
                          >
                            Mark Complete
                          </button>
                        </div>
                      )}
                      {booking.status === 'completed_pending_payment' && (
                        <div className="rounded-lg bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-700">
                          Waiting on customer payment
                        </div>
                      )}
                      {booking.status === 'completed' && booking.paymentRecord && (
                        <div className="flex items-center gap-2 rounded-lg bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-emerald-700">
                          ✓ Paid via {booking.paymentRecord.paymentMode}
                        </div>
                      )}
                      {booking.status === 'completed' && !booking.paymentRecord && (
                        <div className="rounded-lg bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-emerald-700">
                          ✓ Completed
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                  <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p className="mt-4 text-sm font-medium text-slate-900">No jobs yet</p>
                  <p className="mt-1 text-sm text-slate-500">Check available requests to get started</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'jobs' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">All Jobs</h3>
              {workerBookings.length > 0 ? (
                workerBookings.map((booking) => (
                  <div key={booking.id} className="card">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <img
                          src={booking.workerAvatar}
                          alt={booking.workerName}
                          className="h-12 w-12 rounded-xl bg-slate-100 object-cover"
                        />
                        <div>
                          <h4 className="text-base font-semibold text-slate-900">{booking.customerName}</h4>
                          <p className="text-sm text-slate-500">{booking.category}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {booking.date} at {booking.time}
                        </div>
                        <span className="font-semibold text-slate-900">₹{booking.amount.toLocaleString()}</span>
                        <span className={`badge ${statusConfig[booking.status].bg} ${statusConfig[booking.status].color}`}>
                          {statusConfig[booking.status].label}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {booking.address}
                      </div>
                      {booking.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusChange(booking.id, 'confirmed')}
                            className="rounded-lg bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-200 transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleStatusChange(booking.id, 'cancelled')}
                            className="rounded-lg bg-red-100 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-200 transition-colors"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                      {booking.status === 'confirmed' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusChange(booking.id, 'in_progress')}
                            className="rounded-lg bg-brand-100 px-4 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-200 transition-colors"
                          >
                            Start Work
                          </button>
                        </div>
                      )}
                      {booking.status === 'in_progress' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusChange(booking.id, 'completed_pending_payment')}
                            className="rounded-lg bg-orange-100 px-4 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-200 transition-colors"
                          >
                            Mark Complete
                          </button>
                        </div>
                      )}
                      {booking.status === 'completed_pending_payment' && (
                        <div className="rounded-lg bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-700">
                          Waiting on customer payment
                        </div>
                      )}
                      {booking.status === 'completed' && booking.paymentRecord && (
                        <div className="flex items-center gap-2 rounded-lg bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-emerald-700">
                          ✓ Paid via {booking.paymentRecord.paymentMode}
                        </div>
                      )}
                      {booking.status === 'completed' && !booking.paymentRecord && (
                        <div className="rounded-lg bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-emerald-700">
                          ✓ Completed
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                  <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p className="mt-4 text-sm font-medium text-slate-900">No jobs yet</p>
                  <p className="mt-1 text-sm text-slate-500">Check available requests to get started</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">Available Requests in Your Category</h3>
              {acceptanceMessage && (
                <div className={`rounded-xl border p-4 ${
                  acceptanceMessage.success
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-700'
                }`}>
                  <p className="text-sm font-medium">{acceptanceMessage.message}</p>
                </div>
              )}
              {pendingRequests.length > 0 ? (
                pendingRequests.map((request) => (
                  <div key={request.id} className="card border-amber-200 bg-gradient-to-br from-amber-50 to-white">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                            <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </div>
                          <div>
                            <h4 className="text-base font-semibold text-slate-900">{request.customerName}</h4>
                            <p className="text-sm text-slate-500">{request.category}</p>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          <div>
                            <p className="text-xs text-slate-600">Date & Time</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">{request.date} • {request.time}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600">Budget</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">₹{request.amount.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600">Phone</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">
                              {request.customerPhone || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600">Status</p>
                            <p className="mt-1 text-sm font-semibold text-amber-700">New Request</p>
                          </div>
                        </div>

                        <div className="mt-3">
                          <p className="text-xs text-slate-600">Location</p>
                          <div className="mt-1 flex items-start gap-2">
                            <svg className="h-4 w-4 flex-shrink-0 text-slate-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <p className="text-sm text-slate-700">{request.address}</p>
                          </div>
                        </div>

                        {request.note && (
                          <div className="mt-3">
                            <p className="text-xs text-slate-600">Work Description</p>
                            <p className="mt-1 text-sm text-slate-700">{request.note}</p>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleAcceptRequest(request.id)}
                        disabled={acceptingRequestId === request.id}
                        className="mt-4 flex-shrink-0 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed sm:mt-0 sm:whitespace-nowrap"
                      >
                        {acceptingRequestId === request.id ? (
                          <>
                            <span className="inline-block h-3 w-3 rounded-full bg-white animate-pulse mr-2"></span>
                            Accepting...
                          </>
                        ) : (
                          '✓ Accept Request'
                        )}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                  <svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="mt-4 text-sm font-medium text-slate-900">No available requests</p>
                  <p className="mt-1 text-sm text-slate-500">Check back later or explore your profile</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-slate-900">Profile Information</h3>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Full Name</label>
                    <input type="text" defaultValue={user?.name} className="input-field mt-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Phone</label>
                    <input type="tel" defaultValue={user?.phone} className="input-field mt-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Email</label>
                    <input type="email" defaultValue={user?.email} className="input-field mt-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Location</label>
                    <input type="text" defaultValue="Koramangala, Bangalore" className="input-field mt-2" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Bio</label>
                    <textarea
                      defaultValue="Experienced local technician delivering fast, friendly service."
                      rows={3}
                      className="input-field mt-2 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Hourly Rate (₹)</label>
                    <input type="number" defaultValue="500" className="input-field mt-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Experience (Years)</label>
                    <input type="number" defaultValue="10" className="input-field mt-2" />
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button className="btn-primary">Save Changes</button>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-slate-900">Skills & Services</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {['Wiring', 'Panel Upgrade', 'Smart Home', 'Safety Inspection', 'Generator Install'].map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-2 text-sm font-medium text-brand-700"
                    >
                      {skill}
                      <button className="text-brand-400 hover:text-brand-600 transition-colors">
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <input type="text" placeholder="Add a new skill..." className="input-field !py-2.5" />
                  <button className="btn-secondary flex-shrink-0 !py-2.5">Add</button>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold text-slate-900">Availability</h3>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                    <label
                      key={day}
                      className={`cursor-pointer rounded-xl border-2 py-3 text-center text-sm font-medium transition-all ${
                        i < 6
                          ? 'border-brand-500 bg-brand-50 text-brand-700'
                          : 'border-slate-200 text-slate-400'
                      }`}
                    >
                      <input type="checkbox" defaultChecked={i < 6} className="sr-only" />
                      {day}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
