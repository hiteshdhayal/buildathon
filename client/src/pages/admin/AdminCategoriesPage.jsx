import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [iconFile, setIconFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchCategories = () => {
    api.get('/categories').then(r => setCategories(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      if (form.description) fd.append('description', form.description);
      if (iconFile) fd.append('icon', iconFile);

      if (editingId) {
        await api.put(`/categories/${editingId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/categories', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setShowForm(false);
      setEditingId(null);
      setForm({ name: '', description: '' });
      setIconFile(null);
      fetchCategories();
    } catch (err) { setError(err.response?.data?.message || 'Failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this category?')) return;
    try { await api.delete(`/categories/${id}`); fetchCategories(); } catch {}
  };

  const handleEdit = (cat) => {
    setForm({ name: cat.name, description: cat.description || '' });
    setEditingId(cat._id);
    setShowForm(true);
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="page-header flex items-start justify-between">
          <div>
            <h1 className="page-title">Categories</h1>
            <p className="page-subtitle">Manage service categories</p>
          </div>
          <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ name: '', description: '' }); }} className="btn-primary text-sm py-2 px-4">
            {showForm ? '✕ Cancel' : '+ Add Category'}
          </button>
        </div>

        {error && <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

        {showForm && (
          <div className="card p-6 mb-6">
            <h2 className="section-title mb-4">{editingId ? 'Edit Category' : 'New Category'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Name *</label>
                <input className="input-field" placeholder="e.g. Plumbing" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div>
                <label className="label">Description</label>
                <input className="input-field" placeholder="Short description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              <div>
                <label className="label">Icon Image</label>
                <input type="file" accept="image/*" className="input-field file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1 file:text-sm file:text-white" onChange={e => setIconFile(e.target.files[0])} />
              </div>
              <button type="submit" className="btn-primary text-sm" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update' : 'Create'}</button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="card h-16 animate-pulse" />)}</div>
        ) : (
          <div className="space-y-3">
            {categories.map(cat => (
              <div key={cat._id} className="card p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {cat.icon ? <img src={cat.icon} alt="" className="h-10 w-10 rounded-lg" /> : <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-xl">📂</div>}
                  <div>
                    <p className="font-medium text-white">{cat.name}</p>
                    {cat.description && <p className="text-sm text-gray-400">{cat.description}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${cat.isActive ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/15 text-red-400 border border-red-500/20'}`}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <button onClick={() => handleEdit(cat)} className="btn-secondary text-xs py-1 px-3">Edit</button>
                  <button onClick={() => handleDelete(cat._id)} className="btn-danger text-xs py-1 px-3">Deactivate</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
