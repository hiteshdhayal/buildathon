import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [providerProfile, setProviderProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggleLoading, setToggleLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/bookings?limit=5'),
      api.get('/auth/me'),
    ]).then(([bRes, mRes]) => {
      setBookings(bRes.data.data);
      setProviderProfile(mRes.data.data?.provider);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleAvailability = async () => {
    setToggleLoading(true);
    try {
      const { data } = await api.put('/providers/availability');
      setProviderProfile(p => ({ ...p, isAvailable: data.data.isAvailable }));
    } catch {}
    finally { setToggleLoading(false); }
  };

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'Requested').length,
    active: bookings.filter(b => ['Confirmed','In-progress'].includes(b.status)).length,
    completed: bookings.filter(b => b.status === 'Completed').length,
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="page-header flex items-start justify-between">
          <div>
            <h1 className="page-title">Provider Dashboard</h1>
            <p className="page-subtitle">Welcome back, {user?.name?.split(' ')[0]}!</p>
          </div>
          {providerProfile && (
            <button onClick={toggleAvailability} disabled={toggleLoading}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${providerProfile.isAvailable ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25' : 'bg-red-500/15 text-red-400 border border-red-500/20 hover:bg-red-500/25'}`}>
              <span className={`h-2 w-2 rounded-full ${providerProfile.isAvailable ? 'bg-emerald-400' : 'bg-red-400'}`} />
              {providerProfile.isAvailable ? 'Available' : 'Unavailable'}
            </button>
          )}
        </div>

        {/* Approval Warning */}
        {providerProfile && !providerProfile.isApproved && (
          <div className="mb-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-yellow-400">
            ⚠️ <strong>Account pending approval.</strong> You can set up your profile but cannot accept bookings until an admin approves your account.
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
          <div className="stat-card"><p className="text-sm text-gray-400">Total</p><p className="text-3xl font-bold text-white">{stats.total}</p></div>
          <div className="stat-card"><p className="text-sm text-gray-400">Pending</p><p className="text-3xl font-bold text-yellow-400">{stats.pending}</p></div>
          <div className="stat-card"><p className="text-sm text-gray-400">Active</p><p className="text-3xl font-bold text-blue-400">{stats.active}</p></div>
          <div className="stat-card"><p className="text-sm text-gray-400">Completed</p><p className="text-3xl font-bold text-emerald-400">{stats.completed}</p></div>
        </div>

        {/* Quick Links */}
        <div className="grid gap-4 sm:grid-cols-3 mb-8">
          <Link to="/provider/bookings" className="card-hover p-5 flex items-center gap-3">
            <div className="text-2xl">📋</div>
            <div><p className="font-semibold text-white">Manage Bookings</p><p className="text-sm text-gray-400">Accept or reject requests</p></div>
          </Link>
          <Link to="/provider/services" className="card-hover p-5 flex items-center gap-3">
            <div className="text-2xl">🔧</div>
            <div><p className="font-semibold text-white">My Services</p><p className="text-sm text-gray-400">Create and manage services</p></div>
          </Link>
          <Link to="/provider/profile" className="card-hover p-5 flex items-center gap-3">
            <div className="text-2xl">👤</div>
            <div><p className="font-semibold text-white">My Profile</p><p className="text-sm text-gray-400">Edit bio and portfolio</p></div>
          </Link>
        </div>

        {/* Recent Bookings */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Requests</h2>
            <Link to="/provider/bookings" className="text-sm text-blue-400 hover:text-blue-300">View all →</Link>
          </div>

          {loading ? (
            <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />)}</div>
          ) : bookings.length === 0 ? (
            <div className="py-10 text-center text-gray-400">
              <div className="text-4xl mb-3">📭</div>
              <p>No bookings yet. Set up your profile and services to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map(b => (
                <Link key={b._id} to={`/provider/bookings/${b._id}`} className="flex items-center justify-between rounded-xl border border-white/5 p-4 hover:bg-white/5 transition-colors">
                  <div>
                    <p className="font-medium text-white">{b.serviceId?.title || 'Service'}</p>
                    <p className="text-sm text-gray-400">Customer: {b.customerId?.name} · {new Date(b.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
