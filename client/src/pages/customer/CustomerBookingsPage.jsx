import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const STATUSES = ['', 'Requested', 'Confirmed', 'In-progress', 'Completed', 'Cancelled'];

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10 });
    if (status) params.set('status', status);
    api.get(`/bookings?${params}`).then(r => {
      setBookings(r.data.data);
      setPagination(r.data.pagination);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [status, page]);

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="page-header">
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">Track all your service bookings</p>
        </div>

        {/* Status Filter */}
        <div className="mb-6 flex flex-wrap gap-2">
          {STATUSES.map(s => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${status === s ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">{Array(5).fill(0).map((_, i) => <div key={i} className="card h-20 animate-pulse" />)}</div>
        ) : bookings.length === 0 ? (
          <div className="card py-16 text-center">
            <div className="text-5xl mb-4">📋</div>
            <p className="text-gray-400">No bookings found.</p>
            <Link to="/services" className="btn-primary mt-4 px-4 py-2 text-sm inline-flex">Browse Services</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(b => (
              <Link key={b._id} to={`/bookings/${b._id}`} className="card-hover flex items-center justify-between p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl">🔧</div>
                  <div>
                    <p className="font-semibold text-white">{b.serviceId?.title || 'Service'}</p>
                    <p className="text-sm text-gray-400">
                      {new Date(b.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} at {b.scheduledTime}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">Provider: {b.providerId?.userId?.name || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={b.status} />
                  <span className="text-sm font-semibold text-blue-400">₹{b.priceSnapshot?.basePrice}</span>
                </div>
              </Link>
            ))}

            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`h-9 w-9 rounded-lg text-sm font-medium ${p === page ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
