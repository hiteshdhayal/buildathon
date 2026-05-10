import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import ServiceCard from '../components/ServiceCard';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryId = searchParams.get('categoryId') || '';
  const city = searchParams.get('city') || '';
  const area = searchParams.get('area') || '';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (categoryId) params.set('categoryId', categoryId);
    if (city) params.set('city', city);
    if (area) params.set('area', area);
    params.set('page', page);
    params.set('limit', 12);

    api.get(`/services?${params}`).then(r => {
      setServices(r.data.data);
      setPagination(r.data.pagination);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [categoryId, city, area, page]);

  const updateFilter = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="page-header">
          <h1 className="page-title">Browse Services</h1>
          <p className="page-subtitle">Find trusted local professionals in your area</p>
        </div>

        {/* Filters */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Category</label>
            <select
              id="category-filter"
              className="input-field"
              value={categoryId}
              onChange={(e) => updateFilter('categoryId', e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">City</label>
            <input
              id="city-filter"
              type="text"
              className="input-field"
              placeholder="e.g. Mumbai"
              value={city}
              onChange={(e) => updateFilter('city', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Area</label>
            <input
              id="area-filter"
              type="text"
              className="input-field"
              placeholder="e.g. Andheri"
              value={area}
              onChange={(e) => updateFilter('area', e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="card h-64 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="card py-20 text-center">
            <div className="mb-4 text-5xl">🔍</div>
            <h3 className="text-lg font-semibold text-white">No services found</h3>
            <p className="mt-2 text-gray-400">Try adjusting your filters</p>
            <button onClick={() => setSearchParams({})} className="btn-secondary mt-4 px-4 py-2 text-sm">
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-400">
              {pagination.total} service{pagination.total !== 1 ? 's' : ''} found
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {services.map((s) => <ServiceCard key={s._id} service={s} />)}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => { const sp = new URLSearchParams(searchParams); sp.set('page', p); setSearchParams(sp); }}
                    className={`h-9 w-9 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
