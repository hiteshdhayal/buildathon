import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, active: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings?limit=5').then(r => {
      const b = r.data.data;
      setBookings(b);
      setStats({
        total: r.data.pagination.total,
        completed: b.filter(x => x.status === 'Completed').length,
        active: b.filter(x => ['Requested','Confirmed','In-progress'].includes(x.status)).length,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="page-header">
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="page-subtitle">Manage your service bookings</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="stat-card">
            <p className="text-sm text-gray-400">Total Bookings</p>
            <p className="text-3xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-gray-400">Active</p>
            <p className="text-3xl font-bold text-blue-400">{stats.active}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-gray-400">Completed</p>
            <p className="text-3xl font-bold text-emerald-400">{stats.completed}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 sm:grid-cols-2 mb-8">
          <Link to="/services" className="card-hover p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl">🔍</div>
            <div>
              <p className="font-semibold text-white">Browse Services</p>
              <p className="text-sm text-gray-400">Find and book a service</p>
            </div>
          </Link>
          <Link to="/bookings" className="card-hover p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-2xl">📋</div>
            <div>
              <p className="font-semibold text-white">My Bookings</p>
              <p className="text-sm text-gray-400">View all your bookings</p>
            </div>
          </Link>
        </div>

        {/* Recent Bookings */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Bookings</h2>
            <Link to="/bookings" className="text-sm text-blue-400 hover:text-blue-300">View all →</Link>
          </div>

          {loading ? (
            <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />)}</div>
          ) : bookings.length === 0 ? (
            <div className="py-10 text-center">
              <div className="text-4xl mb-3">📋</div>
              <p className="text-gray-400">No bookings yet.</p>
              <Link to="/services" className="btn-primary mt-4 px-4 py-2 text-sm inline-flex">Book your first service</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map(b => (
                <Link key={b._id} to={`/bookings/${b._id}`} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4 hover:bg-white/5 transition-colors">
                  <div>
                    <p className="font-medium text-white">{b.serviceId?.title || 'Service'}</p>
                    <p className="text-sm text-gray-400">{new Date(b.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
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
