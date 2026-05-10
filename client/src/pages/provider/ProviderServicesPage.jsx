import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function ProviderServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', basePrice: '', priceUnit: 'per visit', categoryId: '', city: '', area: '' });
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchServices = () => {
    api.get('/auth/me').then(async r => {
      const provider = r.data.data?.provider;
      if (provider) {
        // We need to filter services by provider — let's get from bookings services list approach
        // Actually services are filtered by providerId on the API; use GET /services with providerId query isn't standard
        // Instead we get them through the provider profile
        const provRes = await api.get(`/providers/${provider._id}`);
        setServices(provRes.data.data?.services || []);
      }
    }).catch(() => {}).finally(() => setLoading(false));
    api.get('/categories').then(r => setCategories(r.data.data)).catch(() => {});
  };

  useEffect(() => { fetchServices(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      images.forEach(img => fd.append('images', img));

      if (editingId) {
        await api.put(`/services/${editingId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/services', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setShowForm(false);
      setEditingId(null);
      setForm({ title: '', description: '', basePrice: '', priceUnit: 'per visit', categoryId: '', city: '', area: '' });
      setImages([]);
      fetchServices();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save service.'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await api.delete(`/services/${id}`);
      fetchServices();
    } catch (err) { setError(err.response?.data?.message || 'Failed to delete.'); }
  };

  const handleEdit = (svc) => {
    setForm({ title: svc.title, description: svc.description, basePrice: svc.basePrice, priceUnit: svc.priceUnit, categoryId: svc.categoryId?._id || '', city: svc.city || '', area: svc.area || '' });
    setEditingId(svc._id);
    setShowForm(true);
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="page-header flex items-start justify-between">
          <div>
            <h1 className="page-title">My Services</h1>
            <p className="page-subtitle">Create and manage your service listings</p>
          </div>
          <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ title: '', description: '', basePrice: '', priceUnit: 'per visit', categoryId: '', city: '', area: '' }); }} className="btn-primary text-sm py-2 px-4">
            {showForm ? '✕ Cancel' : '+ Add Service'}
          </button>
        </div>

        {error && <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

        {/* Form */}
        {showForm && (
          <div className="card p-6 mb-6">
            <h2 className="section-title mb-4">{editingId ? 'Edit Service' : 'New Service'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Service Title *</label>
                <input className="input-field" placeholder="e.g. Residential Plumbing Repair" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              </div>
              <div>
                <label className="label">Description *</label>
                <textarea className="input-field resize-none" rows={3} placeholder="Describe what's included..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Base Price (₹) *</label>
                  <input className="input-field" type="number" min="0" placeholder="500" value={form.basePrice} onChange={e => setForm({...form, basePrice: e.target.value})} required />
                </div>
                <div>
                  <label className="label">Price Unit *</label>
                  <select className="input-field" value={form.priceUnit} onChange={e => setForm({...form, priceUnit: e.target.value})}>
                    <option value="per hour">Per Hour</option>
                    <option value="per visit">Per Visit</option>
                    <option value="fixed">Fixed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Category *</label>
                <select className="input-field" value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})} required>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">City</label>
                  <input className="input-field" placeholder="Mumbai" value={form.city} onChange={e => setForm({...form, city: e.target.value})} />
                </div>
                <div>
                  <label className="label">Area</label>
                  <input className="input-field" placeholder="Andheri" value={form.area} onChange={e => setForm({...form, area: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="label">Service Images</label>
                <input type="file" accept="image/*" multiple className="input-field file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1 file:text-sm file:text-white" onChange={e => setImages(Array.from(e.target.files))} />
              </div>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editingId ? 'Update Service' : 'Create Service'}
              </button>
            </form>
          </div>
        )}

        {/* Services List */}
        {loading ? (
          <div className="space-y-4">{Array(3).fill(0).map((_, i) => <div key={i} className="card h-24 animate-pulse" />)}</div>
        ) : services.length === 0 ? (
          <div className="card py-16 text-center">
            <div className="text-5xl mb-4">🔧</div>
            <p className="text-gray-400">No services yet. Add your first service!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {services.map(svc => (
              <div key={svc._id} className="card p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {svc.images?.[0] ? (
                    <img src={svc.images[0]} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-500/10 text-2xl">🔧</div>
                  )}
                  <div>
                    <p className="font-semibold text-white">{svc.title}</p>
                    <p className="text-sm text-gray-400">{svc.categoryId?.name}</p>
                    <p className="text-blue-400 font-semibold text-sm">₹{svc.basePrice} <span className="text-gray-500 font-normal">{svc.priceUnit}</span></p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(svc)} className="btn-secondary text-sm py-2 px-3">Edit</button>
                  <button onClick={() => handleDelete(svc._id)} className="btn-danger text-sm py-2 px-3">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
