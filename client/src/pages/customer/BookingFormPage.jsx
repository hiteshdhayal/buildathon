import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';

export default function BookingFormPage() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    street: '', city: '', area: '', scheduledDate: '', scheduledTime: '', notes: '',
  });
  const [images, setImages] = useState([]);

  useEffect(() => {
    api.get(`/services/${serviceId}`).then(r => {
      const svc = r.data.data;
      if (!svc.providerId?.isApproved || !svc.providerId?.isAvailable) {
        setError('This provider is currently unavailable.');
      }
      setService(svc);
    }).catch(() => navigate('/services')).finally(() => setLoading(false));
  }, [serviceId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.street || !form.city || !form.area || !form.scheduledDate || !form.scheduledTime) {
      return setError('Please fill in all required fields.');
    }
    const today = new Date(); today.setHours(0,0,0,0);
    if (new Date(form.scheduledDate) < today) return setError('Please select a future date.');

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('serviceId', serviceId);
      fd.append('address[street]', form.street);
      fd.append('address[city]', form.city);
      fd.append('address[area]', form.area);
      fd.append('scheduledDate', form.scheduledDate);
      fd.append('scheduledTime', form.scheduledTime);
      if (form.notes) fd.append('notes', form.notes);
      images.forEach(img => fd.append('images', img));

      const { data } = await api.post('/bookings', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate(`/bookings/${data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" /></div>;

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to={`/services/${serviceId}`} className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">← Back to Service</Link>
        <h1 className="page-title mb-8">Book Service</h1>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="card p-6">
              {error && <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Service Address</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="label">Street Address *</label>
                      <input className="input-field" type="text" placeholder="123 Main Street" value={form.street} onChange={e => setForm({...form, street: e.target.value})} required />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="label">City *</label>
                        <input className="input-field" type="text" placeholder="Mumbai" value={form.city} onChange={e => setForm({...form, city: e.target.value})} required />
                      </div>
                      <div>
                        <label className="label">Area *</label>
                        <input className="input-field" type="text" placeholder="Andheri" value={form.area} onChange={e => setForm({...form, area: e.target.value})} required />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Schedule</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label">Date *</label>
                      <input className="input-field" type="date" min={new Date().toISOString().split('T')[0]} value={form.scheduledDate} onChange={e => setForm({...form, scheduledDate: e.target.value})} required />
                    </div>
                    <div>
                      <label className="label">Time *</label>
                      <input className="input-field" type="time" value={form.scheduledTime} onChange={e => setForm({...form, scheduledTime: e.target.value})} required />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label">Notes (optional)</label>
                  <textarea className="input-field resize-none" rows={3} placeholder="Any special instructions or details..." value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
                </div>

                <div>
                  <label className="label">Photos (optional)</label>
                  <input type="file" accept="image/*" multiple className="input-field file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1 file:text-sm file:text-white hover:file:bg-blue-500"
                    onChange={e => setImages(Array.from(e.target.files))} />
                  <p className="mt-1 text-xs text-gray-500">Upload photos of the area needing service (max 5MB each)</p>
                </div>

                <button type="submit" className="btn-primary w-full" disabled={submitting}>
                  {submitting ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : 'Confirm Booking'}
                </button>
              </form>
            </div>
          </div>

          {/* Price Summary */}
          {service && (
            <div>
              <div className="card p-6 sticky top-24">
                <h3 className="font-semibold text-white mb-4">Order Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Service</span>
                    <span className="text-white font-medium line-clamp-1 max-w-32">{service.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Provider</span>
                    <span className="text-white">{service.providerId?.userId?.name || 'N/A'}</span>
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <div className="flex justify-between items-end">
                      <span className="text-gray-400">Base Price</span>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-400">₹{service.basePrice}</p>
                        <p className="text-xs text-gray-500">{service.priceUnit}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3 text-xs text-yellow-400">
                  Final price may vary based on work completed. Discussed with provider on site.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
