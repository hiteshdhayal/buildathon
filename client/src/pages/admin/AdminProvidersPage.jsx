import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function AdminProvidersPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [actionLoading, setActionLoading] = useState('');

  const fetchProviders = () => {
    setLoading(true);
    const endpoint = filter === 'pending' ? '/admin/providers/pending' : '/providers?limit=50';
    api.get(endpoint).then(r => setProviders(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchProviders(); }, [filter]);

  const handleAction = async (id, action) => {
    setActionLoading(id + action);
    try {
      await api.put(`/admin/providers/${id}/${action}`);
      fetchProviders();
    } catch {}
    finally { setActionLoading(''); }
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="page-header">
          <h1 className="page-title">Provider Management</h1>
          <p className="page-subtitle">Approve or reject service providers</p>
        </div>

        <div className="mb-6 flex gap-2">
          {['pending', 'all'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-1.5 text-sm font-medium ${filter === f ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {f === 'pending' ? '⏳ Pending Approval' : '🔧 All Providers'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">{Array(5).fill(0).map((_, i) => <div key={i} className="card h-20 animate-pulse" />)}</div>
        ) : providers.length === 0 ? (
          <div className="card py-16 text-center">
            <div className="text-5xl mb-4">✅</div>
            <p className="text-gray-400">{filter === 'pending' ? 'No pending approvals.' : 'No providers found.'}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {providers.map(p => {
              const user = p.userId;
              return (
                <div key={p._id} className="card p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {p.profileImage ? (
                      <img src={p.profileImage} alt="" className="h-12 w-12 rounded-xl object-cover" />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/20 text-xl font-bold text-blue-400">{user?.name?.[0] || 'P'}</div>
                    )}
                    <div>
                      <p className="font-semibold text-white">{user?.name || 'Unknown'}</p>
                      <p className="text-sm text-gray-400">{user?.email} · {p.city}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {p.categories?.slice(0,3).map(c => (
                          <span key={c._id} className="rounded-full bg-blue-500/10 px-2 py-0.5 text-xs text-blue-400">{c.name}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!p.isApproved && (
                      <button onClick={() => handleAction(p._id, 'approve')} disabled={!!actionLoading}
                        className="btn-success text-sm py-2 px-3">
                        {actionLoading === p._id + 'approve' ? '...' : '✓ Approve'}
                      </button>
                    )}
                    <button onClick={() => handleAction(p._id, 'reject')} disabled={!!actionLoading}
                      className="btn-danger text-sm py-2 px-3">
                      {actionLoading === p._id + 'reject' ? '...' : p.isApproved ? 'Deactivate' : '✗ Reject'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
