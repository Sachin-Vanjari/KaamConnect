import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import WorkerCard from '../components/WorkerCard';

const WorkerListPage: React.FC = () => {
  const { workers, categories } = useAppContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<'rating' | 'price-low' | 'price-high' | 'experience'>('rating');
  const [availableOnly, setAvailableOnly] = useState(false);

  const activeWorkers = useMemo(() => workers.filter((worker) => worker.verified), [workers]);

  const filtered = useMemo(() => {
    let result = [...activeWorkers];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          w.skills.some((s) => s.toLowerCase().includes(q)) ||
          w.location.toLowerCase().includes(q) ||
          w.category.toLowerCase().includes(q),
      );
    }

    if (selectedCategory) {
      result = result.filter((w) => w.category === selectedCategory);
    }

    if (availableOnly) {
      result = result.filter((w) => w.available);
    }

    switch (sortBy) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'price-low':
        result.sort((a, b) => a.hourlyRate - b.hourlyRate);
        break;
      case 'price-high':
        result.sort((a, b) => b.hourlyRate - a.hourlyRate);
        break;
      case 'experience':
        result.sort((a, b) => b.experience - a.experience);
        break;
    }

    return result;
  }, [activeWorkers, search, selectedCategory, sortBy, availableOnly]);

  const handleCategoryClick = (catId: string) => {
    const newVal = selectedCategory === catId ? '' : catId;
    setSelectedCategory(newVal);
    if (newVal) {
      setSearchParams({ category: newVal });
    } else {
      setSearchParams({});
    }
  };

  const categoryCounts = useMemo(
    () =>
      activeWorkers.reduce<Record<string, number>>((acc, worker) => {
        acc[worker.category] = (acc[worker.category] || 0) + 1;
        return acc;
      }, {}),
    [activeWorkers],
  );

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Find Workers</h1>
          <p className="mt-2 text-base text-slate-500">
            Browse {activeWorkers.length} registered professionals across {categories.length} categories
          </p>

          {/* Search */}
          <div className="mt-6 relative max-w-2xl">
            <svg className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, skill, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field !pl-12 !py-3.5"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar Filters */}
          <aside className="w-full flex-shrink-0 lg:w-64">
            <div className="card sticky top-24">
              <h3 className="text-sm font-semibold text-slate-900">Filters</h3>

              {/* Categories */}
              <div className="mt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Category</h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.id)}
                      className={`rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                        selectedCategory === cat.id
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat.icon} {cat.name} ({categoryCounts[cat.id] || 0})
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div className="mt-6">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sort By</h4>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="input-field mt-3 !py-2.5 !text-xs"
                >
                  <option value="rating">Highest Rating</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="experience">Most Experienced</option>
                </select>
              </div>

              {/* Available Only */}
              <div className="mt-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-sm text-slate-600">Available now only</span>
                </label>
              </div>

              {/* Clear */}
              {(selectedCategory || search || availableOnly) && (
                <button
                  onClick={() => {
                    setSelectedCategory('');
                    setSearch('');
                    setAvailableOnly(false);
                    setSearchParams({});
                  }}
                  className="mt-5 text-xs font-medium text-brand-600 hover:text-brand-700 transition-colors"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </aside>

          {/* Results */}
          <main className="min-w-0 flex-1">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Showing <span className="font-semibold text-slate-700">{filtered.length}</span> worker{filtered.length !== 1 ? 's' : ''}
              </p>
            </div>

            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {filtered.map((worker) => (
                  <WorkerCard key={worker.id} worker={worker} />
                ))}
              </div>
            ) : (
              <div className="card flex flex-col items-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-3xl">
                  🔍
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">No registered workers found</h3>
                <p className="mt-2 text-sm text-slate-500 max-w-sm">
                  Only verified worker accounts appear here. Ask a worker to sign up if you do not see the service you need.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('');
                    setSearch('');
                    setAvailableOnly(false);
                    setSearchParams({});
                  }}
                  className="btn-primary mt-6 !py-2.5 !px-5 !text-xs"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default WorkerListPage;
