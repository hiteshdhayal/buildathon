import { useState, useEffect } from 'react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (status) params.set('status', status);
    api.get(`/admin/bookings?${params}`).then(r => {
      setBookings(r.data.data);
      setPagination(r.data.pagination);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [status, page]);

  const STATUSES = ['', 'Requested', 'Confirmed', 'In-progress', 'Completed', 'Cancelled'];

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="page-header">
          <h1 className="page-title">All Bookings</h1>
          <p className="page-subtitle">Platform-wide booking management</p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {STATUSES.map(s => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${status === s ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{Array(8).fill(0).map((_, i) => <div key={i} className="card h-16 animate-pulse" />)}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-left text-gray-400">
                    <th className="pb-3 pr-4">Service</th>
                    <th className="pb-3 pr-4">Customer</th>
                    <th className="pb-3 pr-4">Provider</th>
                    <th className="pb-3 pr-4">Date</th>
                    <th className="pb-3 pr-4">Price</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {bookings.map(b => (
                    <tr key={b._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 pr-4 text-white font-medium">{b.serviceId?.title || 'N/A'}</td>
                      <td className="py-3 pr-4 text-gray-300">{b.customerId?.name}</td>
                      <td className="py-3 pr-4 text-gray-300">{b.providerId?.userId?.name || 'N/A'}</td>
                      <td className="py-3 pr-4 text-gray-400">{new Date(b.scheduledDate).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}</td>
                      <td className="py-3 pr-4 text-blue-400 font-semibold">₹{b.priceSnapshot?.basePrice}</td>
                      <td className="py-3"><StatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 pt-6">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} className={`h-9 w-9 rounded-lg text-sm font-medium ${p === page ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
