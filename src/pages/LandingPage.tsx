import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { reviews } from '../data/mockData';
import { useAppContext } from '../context/AppContext';
import WorkerCard from '../components/WorkerCard';
import StarRating from '../components/StarRating';

const LandingPage: React.FC = () => {
  const { categories, workers } = useAppContext();
  const featuredWorkers = useMemo(() => workers.filter((w) => w.featured && w.verified), [workers]);
  const activeWorkers = useMemo(() => workers.filter((w) => w.verified), [workers]);
  const totalJobs = useMemo(() => activeWorkers.reduce((sum, worker) => sum + worker.completedJobs, 0), [activeWorkers]);
  const cities = useMemo(
    () => Array.from(new Set(activeWorkers.map((worker) => worker.location.split(',')[0].trim()))).length,
    [activeWorkers],
  );
  const categoryCounts = useMemo(
    () =>
      activeWorkers.reduce<Record<string, number>>((acc, worker) => {
        acc[worker.category] = (acc[worker.category] || 0) + 1;
        return acc;
      }, {}),
    [activeWorkers],
  );

  const stats = [
    { label: 'Active Workers', value: `${activeWorkers.length}`, icon: '👷' },
    { label: 'Happy Customers', value: '50,000+', icon: '😊' },
    { label: 'Jobs Completed', value: `${totalJobs}`, icon: '✅' },
    { label: 'Cities Served', value: `${cities}`, icon: '🏙️' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900">
        {/* Decorative grid */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIi8+PC9zdmc+')] opacity-60" />
        {/* Gradient orbs */}
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-brand-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-brand-300 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Trusted by customers across India
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Skilled Workers{' '}
              <span className="bg-gradient-to-r from-brand-400 to-cyan-400 bg-clip-text text-transparent">
                Near You
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
              KaamConnect brings verified local professionals to your doorstep. From electricians to painters — book trusted workers in minutes, not hours.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link to="/workers" className="btn-primary !py-4 !px-8 !text-base !shadow-xl !shadow-brand-500/30">
                Find a Worker
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link to="/request" className="inline-flex items-center gap-2 rounded-xl border-2 border-white/20 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/10 hover:border-white/30">
                Book a Service
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative -mt-8 z-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xl shadow-slate-200/50 sm:grid-cols-4 sm:gap-8 sm:p-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl">{stat.icon}</div>
                <div className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{stat.value}</div>
                <div className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="badge-primary mb-4 inline-block">Popular Services</span>
            <h2 className="section-heading mx-auto">What do you need help with?</h2>
            <p className="section-subheading mx-auto">
              Browse our most popular service categories and find the right professional for any job around your home or office.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/workers?category=${cat.id}`}
                className="card-interactive group relative overflow-hidden"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-0 transition-opacity duration-300 group-hover:opacity-5`} />
                <div className="relative">
                  <div className="flex items-center gap-4">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-2xl transition-transform group-hover:scale-110">
                      {cat.icon}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">{cat.name}</h3>
                      <p className="text-sm text-slate-400">{categoryCounts[cat.id] || 0} registered workers</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="bg-slate-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="badge-primary mb-4 inline-block">Simple Process</span>
            <h2 className="section-heading mx-auto">How KaamConnect Works</h2>
            <p className="section-subheading mx-auto">
              Book a skilled professional in three simple steps. No hassle, no waiting.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Search & Browse',
                desc: 'Browse workers by category, location, or skill. Filter by ratings, price, and availability.',
                icon: (
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                ),
              },
              {
                step: '02',
                title: 'Book Instantly',
                desc: 'Submit your service request with details. Get confirmation from the worker within minutes.',
                icon: (
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                ),
              },
              {
                step: '03',
                title: 'Get It Done',
                desc: 'The professional arrives at your doorstep. Pay securely after the job is complete.',
                icon: (
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ),
              },
            ].map((item) => (
              <div key={item.step} className="card relative text-center group">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow-lg shadow-brand-500/30">
                    {item.step}
                  </span>
                </div>
                <div className="mt-4 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition-transform group-hover:scale-110">
                    {item.icon}
                  </div>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Workers */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="badge-primary mb-4 inline-block">Top Rated</span>
              <h2 className="section-heading">Featured Professionals</h2>
              <p className="section-subheading">Hand-picked workers with outstanding ratings and proven track records.</p>
            </div>
            <Link to="/workers" className="btn-secondary flex-shrink-0">
              View All Workers
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {featuredWorkers.length > 0 ? (
              featuredWorkers.map((worker) => (
                <WorkerCard key={worker.id} worker={worker} />
              ))
            ) : (
              <div className="card col-span-full text-center py-14">
                <p className="text-sm font-semibold text-brand-600">No featured workers yet</p>
                <p className="mt-3 text-slate-500">Registered workers will appear here once they complete verification.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gradient-to-br from-brand-950 via-slate-900 to-brand-950 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-brand-300 backdrop-blur-sm mb-4">
              Customer Love
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">What Our Customers Say</h2>
            <p className="mt-3 text-lg text-slate-400 max-w-2xl mx-auto">
              Do not take our word for it — hear from thousands of happy customers.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
              >
                <StarRating rating={review.rating} size="sm" showValue={false} />
                <p className="mt-4 text-sm leading-relaxed text-slate-300">"{review.comment}"</p>
                <div className="mt-5 flex items-center gap-3">
                  <img
                    src={review.avatar}
                    alt={review.customerName}
                    className="h-10 w-10 rounded-full bg-slate-700"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">{review.customerName}</p>
                    <p className="text-xs text-slate-400">{review.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="section-heading mx-auto">Ready to get things done?</h2>
          <p className="section-subheading mx-auto">
            Join thousands of happy customers. Book a trusted professional today and experience hassle-free home services.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/request" className="btn-primary !py-4 !px-10 !text-base">
              Book a Service Now
            </Link>
            <Link to="/workers" className="btn-secondary !py-4 !px-10 !text-base">
              Browse Workers
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
