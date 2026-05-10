import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function ProviderProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ bio: '', city: '', area: '', experience: 0, categories: [] });
  const [profileImg, setProfileImg] = useState(null);
  const [portfolioImgs, setPortfolioImgs] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/auth/me'), api.get('/categories')]).then(([mRes, cRes]) => {
      const p = mRes.data.data?.provider;
      if (p) {
        setProfile(p);
        setForm({ bio: p.bio || '', city: p.city || '', area: p.area || '', experience: p.experience || 0, categories: p.categories?.map(c => c._id) || [] });
      }
      setCategories(cRes.data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleCategory = (id) => {
    setForm(f => ({ ...f, categories: f.categories.includes(id) ? f.categories.filter(c => c !== id) : [...f.categories, id] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const fd = new FormData();
      fd.append('bio', form.bio);
      fd.append('city', form.city);
      fd.append('area', form.area);
      fd.append('experience', form.experience);
      form.categories.forEach(c => fd.append('categories', c));
      if (profileImg) fd.append('profileImage', profileImg);
      portfolioImgs.forEach(img => fd.append('portfolioImages', img));

      const { data } = await api.put('/providers/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(data.data);
      setSuccess('Profile updated successfully!');
    } catch (err) { setError(err.response?.data?.message || 'Failed to update profile.'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" /></div>;

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="page-header">
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Update your provider profile</p>
        </div>

        {success && <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">✓ {success}</div>}
        {error && <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

        {/* Current Profile Image */}
        <div className="card p-6 mb-6 flex items-center gap-4">
          {profile?.profileImage ? (
            <img src={profile.profileImage} alt="" className="h-20 w-20 rounded-2xl object-cover" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-700 text-3xl font-bold text-white">
              P
            </div>
          )}
          <div>
            <p className="text-white font-semibold">Profile Photo</p>
            <p className="text-sm text-gray-400">Avg Rating: ⭐ {profile?.avgRating?.toFixed(1) || '0.0'} ({profile?.totalReviews || 0} reviews)</p>
            {profile?.isApproved ? <span className="badge bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 mt-1">Approved</span> : <span className="badge bg-yellow-500/15 text-yellow-400 border border-yellow-500/20 mt-1">Pending Approval</span>}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-5">
          <div>
            <label className="label">Bio</label>
            <textarea className="input-field resize-none" rows={4} placeholder="Tell customers about your expertise..." value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} maxLength={500} />
            <p className="text-xs text-gray-500 mt-1">{form.bio.length}/500</p>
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
            <label className="label">Years of Experience</label>
            <input className="input-field" type="number" min="0" max="50" value={form.experience} onChange={e => setForm({...form, experience: Number(e.target.value)})} />
          </div>

          <div>
            <label className="label">Service Categories</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {categories.map(c => (
                <button key={c._id} type="button" onClick={() => toggleCategory(c._id)}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors border ${form.categories.includes(c._id) ? 'border-blue-500 bg-blue-500/20 text-blue-400' : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'}`}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Update Profile Photo</label>
            <input type="file" accept="image/*" className="input-field file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1 file:text-sm file:text-white" onChange={e => setProfileImg(e.target.files[0])} />
          </div>

          <div>
            <label className="label">Add Portfolio Images</label>
            <input type="file" accept="image/*" multiple className="input-field file:mr-3 file:rounded-lg file:border-0 file:bg-purple-600 file:px-3 file:py-1 file:text-sm file:text-white" onChange={e => setPortfolioImgs(Array.from(e.target.files))} />
            {profile?.portfolioImages?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {profile.portfolioImages.slice(0, 6).map((img, i) => <img key={i} src={img} alt="" className="h-16 w-16 rounded-lg object-cover" />)}
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
