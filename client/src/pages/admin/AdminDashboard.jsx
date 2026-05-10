import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setStats(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const cards = stats ? [
    { label: 'Total Bookings', value: stats.totalBookings, icon: '📋', color: 'blue', link: '/admin/bookings' },
    { label: 'Pending Approvals', value: stats.pendingApprovals, icon: '⏳', color: 'yellow', link: '/admin/providers' },
    { label: 'Active Providers', value: stats.activeProviders, icon: '🔧', color: 'emerald', link: '/admin/providers' },
    { label: 'Total Customers', value: stats.totalCustomers, icon: '👥', color: 'purple', link: '#' },
    { label: 'Completed Jobs', value: stats.completedBookings, icon: '✅', color: 'emerald', link: '/admin/bookings' },
  ] : [];

  const colorMap = {
    blue: 'bg-blue-500/10 text-blue-400',
    yellow: 'bg-yellow-500/10 text-yellow-400',
    emerald: 'bg-emerald-500/10 text-emerald-400',
    purple: 'bg-purple-500/10 text-purple-400',
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Platform overview and management</p>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{Array(5).fill(0).map((_, i) => <div key={i} className="card h-28 animate-pulse" />)}</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-8">
            {cards.map(c => (
              <Link key={c.label} to={c.link} className="stat-card hover:border-white/10 transition-colors">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${colorMap[c.color]}`}>{c.icon}</div>
                <p className="text-2xl font-bold text-white">{c.value}</p>
                <p className="text-sm text-gray-400">{c.label}</p>
              </Link>
            ))}
          </div>
        )}

        {/* Quick Links */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/admin/providers', icon: '🔧', title: 'Manage Providers', desc: 'Approve or reject providers' },
            { to: '/admin/categories', icon: '📂', title: 'Categories', desc: 'Manage service categories' },
            { to: '/admin/bookings', icon: '📋', title: 'All Bookings', desc: 'View all platform bookings' },
            { to: '/admin/reviews', icon: '⭐', title: 'Reviews', desc: 'Moderate customer reviews' },
          ].map(l => (
            <Link key={l.to} to={l.to} className="card-hover p-6 flex flex-col gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl">{l.icon}</div>
              <div>
                <p className="font-semibold text-white">{l.title}</p>
                <p className="text-sm text-gray-400">{l.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
