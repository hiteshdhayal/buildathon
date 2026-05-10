import { useState, useEffect } from 'react';
import api from '../../api/axios';
import StarRating from '../../components/StarRating';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [actionLoading, setActionLoading] = useState('');

  const fetchReviews = () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: 20 });
    if (filter !== '') params.set('isHidden', filter);
    api.get(`/admin/reviews?${params}`).then(r => setReviews(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchReviews(); }, [filter]);

  const toggleHide = async (id, current) => {
    setActionLoading(id);
    try {
      await api.put(`/reviews/${id}/moderate`, { isHidden: !current });
      fetchReviews();
    } catch {}
    finally { setActionLoading(''); }
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="page-header">
          <h1 className="page-title">Review Moderation</h1>
          <p className="page-subtitle">Manage customer reviews</p>
        </div>

        <div className="mb-6 flex gap-2">
          {[['', 'All Reviews'], ['false', 'Visible'], ['true', 'Hidden']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${filter === val ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">{Array(5).fill(0).map((_, i) => <div key={i} className="card h-24 animate-pulse" />)}</div>
        ) : reviews.length === 0 ? (
          <div className="card py-16 text-center"><div className="text-5xl mb-4">⭐</div><p className="text-gray-400">No reviews found.</p></div>
        ) : (
          <div className="space-y-4">
            {reviews.map(r => (
              <div key={r._id} className={`card p-5 ${r.isHidden ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium text-white">{r.customerId?.name || 'Anonymous'}</span>
                      <StarRating rating={r.rating} showNumber={false} />
                      {r.isModerated && <span className="badge bg-purple-500/15 text-purple-400 border border-purple-500/20">Moderated</span>}
                      {r.isHidden && <span className="badge bg-red-500/15 text-red-400 border border-red-500/20">Hidden</span>}
                    </div>
                    {r.comment && <p className="text-sm text-gray-300 mb-2">"{r.comment}"</p>}
                    <p className="text-xs text-gray-500">
                      Service: {r.bookingId?.serviceId?.title || 'N/A'} · Provider: {r.providerId?.userId?.name || 'N/A'} · {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button onClick={() => toggleHide(r._id, r.isHidden)} disabled={!!actionLoading}
                    className={`text-sm py-1.5 px-3 rounded-lg transition-colors ${r.isHidden ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25' : 'bg-red-500/15 text-red-400 hover:bg-red-500/25'}`}>
                    {actionLoading === r._id ? '...' : r.isHidden ? '👁 Show' : '🚫 Hide'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
