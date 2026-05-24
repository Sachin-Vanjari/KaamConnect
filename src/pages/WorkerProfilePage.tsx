import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import StarRating from '../components/StarRating';

const WorkerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { findWorkerById, bookings } = useAppContext();
  const worker = findWorkerById(id || '');
  const [activeTab, setActiveTab] = useState<'about' | 'reviews'>('about');
  const reviews = bookings
    .filter((booking) => booking.workerId === id && booking.customerReview)
    .map((booking) => booking.customerReview!)
    .sort((a, b) => Number(new Date(b.date)) - Number(new Date(a.date)));

  if (!worker) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Worker not found</h2>
          <p className="mt-2 text-slate-500">This worker profile doesn't exist.</p>
          <Link to="/workers" className="btn-primary mt-6 inline-flex">
            Browse Workers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Breadcrumb */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Link to="/workers" className="hover:text-brand-600 transition-colors">Workers</Link>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-slate-600">{worker.name}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Main Content */}
          <div className="min-w-0 flex-1">
            {/* Profile Header */}
            <div className="card">
              <div className="flex flex-col items-start gap-6 sm:flex-row">
                <div className="relative">
                  <img
                    src={worker.avatar}
                    alt={worker.name}
                    className="h-24 w-24 rounded-2xl bg-slate-100 object-cover ring-4 ring-white shadow-lg sm:h-28 sm:w-28"
                  />
                  {worker.available && (
                    <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-3 border-white bg-emerald-500 shadow-sm">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-start gap-3">
                    <h1 className="text-2xl font-bold text-slate-900">{worker.name}</h1>
                    {worker.verified && (
                      <span className="badge-primary flex items-center gap-1 mt-1">
                        <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Verified
                      </span>
                    )}
                    {worker.available ? (
                      <span className="badge-success mt-1">Available</span>
                    ) : (
                      <span className="badge-warning mt-1">Busy</span>
                    )}
                  </div>
                  <p className="mt-1 text-base text-slate-500 capitalize">{worker.category.replace('-', ' ')}</p>

                  <div className="mt-3">
                    <StarRating rating={worker.rating} size="md" reviewCount={worker.reviewCount} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {worker.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {worker.experience} years experience
                    </span>
                    <span className="flex items-center gap-1.5">
                      <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {worker.completedJobs} jobs done
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-6 flex gap-1 border-b border-slate-200">
              {(['about', 'reviews'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-3 text-sm font-medium capitalize transition-all border-b-2 -mb-px ${
                    activeTab === tab
                      ? 'border-brand-600 text-brand-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'about' && (
              <div className="mt-6 space-y-6">
                <div className="card">
                  <h3 className="text-base font-semibold text-slate-900">About</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{worker.bio}</p>
                </div>

                <div className="card">
                  <h3 className="text-base font-semibold text-slate-900">Skills & Expertise</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {worker.skills.map((skill) => (
                      <span key={skill} className="rounded-xl bg-brand-50 px-4 py-2 text-sm font-medium text-brand-700">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-base font-semibold text-slate-900">Languages</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {worker.languages.map((lang) => (
                      <span key={lang} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600">
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="mt-6 space-y-4">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div key={review.id} className="card">
                      <div className="flex items-start gap-4">
                        <img
                          src={review.avatar}
                          alt={review.customerName}
                          className="h-10 w-10 rounded-full bg-slate-100"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-semibold text-slate-900">{review.customerName}</h4>
                            <span className="text-xs text-slate-400">{review.date}</span>
                          </div>
                          <div className="mt-1">
                            <StarRating rating={review.rating} size="sm" showValue={false} />
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600">{review.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="card py-14 text-center">
                    <p className="text-sm font-semibold text-slate-900">No reviews yet</p>
                    <p className="mt-2 text-sm text-slate-500">Once a customer leaves feedback, it will appear here.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="w-full flex-shrink-0 lg:w-80">
            <div className="card sticky top-24 space-y-6">
              {/* Pricing */}
              <div>
                <p className="text-sm text-slate-500">Starting from</p>
                <p className="mt-1 text-3xl font-bold text-slate-900">
                  ₹{worker.hourlyRate}
                  <span className="text-base font-normal text-slate-400">/hour</span>
                </p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-50 p-4 text-center">
                  <p className="text-2xl font-bold text-slate-900">{worker.rating}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Rating</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 text-center">
                  <p className="text-2xl font-bold text-slate-900">{worker.responseTime}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Response</p>
                </div>
              </div>

              {/* CTA */}
              <Link
                to={`/request?worker=${worker.id}&category=${worker.category}`}
                className="btn-primary w-full !py-3.5"
              >
                Book Now
              </Link>
              <button className="btn-secondary w-full !py-3.5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Contact Worker
              </button>

              {/* Contact Info */}
              <div className="space-y-3 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <svg className="h-4 w-4 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {worker.phone}
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <svg className="h-4 w-4 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {worker.location}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default WorkerProfilePage;
