import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function ProviderBookingDetail() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [showComplete, setShowComplete] = useState(false);
  const [workNotes, setWorkNotes] = useState('');
  const [beforeImages, setBeforeImages] = useState([]);
  const [afterImages, setAfterImages] = useState([]);
  const [cancelReason, setCancelReason] = useState('');

  const fetchBooking = () => {
    api.get(`/bookings/${id}`).then(r => setBooking(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchBooking(); }, [id]);

  const doAction = async (url, body = {}) => {
    setActionLoading(true);
    setError('');
    try {
      await api.put(url, body);
      fetchBooking();
    } catch (err) { setError(err.response?.data?.message || 'Action failed.'); }
    finally { setActionLoading(false); }
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const fd = new FormData();
      fd.append('workNotes', workNotes);
      beforeImages.forEach(f => fd.append('beforeImages', f));
      afterImages.forEach(f => fd.append('afterImages', f));
      await api.put(`/bookings/${id}/complete`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShowComplete(false);
      fetchBooking();
    } catch (err) { setError(err.response?.data?.message || 'Failed.'); }
    finally { setActionLoading(false); }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" /></div>;
  if (!booking) return <div className="p-10 text-center text-gray-400">Booking not found.</div>;

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/provider/bookings" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">← All Bookings</Link>

        {error && <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{booking.serviceId?.title}</h1>
                <p className="text-gray-400">Customer: <span className="text-white">{booking.customerId?.name}</span> · {booking.customerId?.phone}</p>
              </div>
              <StatusBadge status={booking.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm mt-4">
              <div><span className="text-gray-400">Date: </span><span className="text-white">{new Date(booking.scheduledDate).toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric'})}</span></div>
              <div><span className="text-gray-400">Time: </span><span className="text-white">{booking.scheduledTime}</span></div>
              <div className="col-span-2"><span className="text-gray-400">Address: </span><span className="text-white">{booking.address?.street}, {booking.address?.area}, {booking.address?.city}</span></div>
              {booking.notes && <div className="col-span-2"><span className="text-gray-400">Notes: </span><span className="text-white">{booking.notes}</span></div>}
              <div><span className="text-gray-400">Price: </span><span className="text-blue-400 font-semibold">₹{booking.priceSnapshot?.basePrice} {booking.priceSnapshot?.priceUnit}</span></div>
            </div>
          </div>

          {/* Actions */}
          <div className="card p-6">
            <h2 className="section-title mb-4">Actions</h2>
            <div className="flex flex-wrap gap-3">
              {booking.status === 'Requested' && (
                <>
                  <button onClick={() => doAction(`/bookings/${id}/confirm`)} disabled={actionLoading} className="btn-success text-sm py-2 px-4">✓ Confirm</button>
                  <button onClick={() => { setCancelReason(prompt('Reason for rejection:') || 'Rejected'); doAction(`/bookings/${id}/reject`, { cancelReason }); }} disabled={actionLoading} className="btn-danger text-sm py-2 px-4">✗ Reject</button>
                </>
              )}
              {booking.status === 'Confirmed' && (
                <button onClick={() => doAction(`/bookings/${id}/start`)} disabled={actionLoading} className="btn-primary text-sm py-2 px-4">▶ Start Job</button>
              )}
              {booking.status === 'In-progress' && (
                <button onClick={() => setShowComplete(!showComplete)} className="btn-success text-sm py-2 px-4">✓ Mark Complete</button>
              )}
              {['Requested','Confirmed','In-progress'].includes(booking.status) && (
                <button onClick={() => doAction(`/bookings/${id}/reject`, { cancelReason: 'Cancelled by provider' })} disabled={actionLoading} className="btn-secondary text-sm py-2 px-4">Cancel</button>
              )}
            </div>

            {showComplete && (
              <form onSubmit={handleComplete} className="mt-4 space-y-4">
                <div>
                  <label className="label">Work Notes</label>
                  <textarea className="input-field resize-none" rows={3} placeholder="Describe the work completed..." value={workNotes} onChange={e => setWorkNotes(e.target.value)} />
                </div>
                <div>
                  <label className="label">Before Photos</label>
                  <input type="file" accept="image/*" multiple className="input-field file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1 file:text-xs file:text-white" onChange={e => setBeforeImages(Array.from(e.target.files))} />
                </div>
                <div>
                  <label className="label">After Photos</label>
                  <input type="file" accept="image/*" multiple className="input-field file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-1 file:text-xs file:text-white" onChange={e => setAfterImages(Array.from(e.target.files))} />
                </div>
                <button type="submit" className="btn-success text-sm" disabled={actionLoading}>
                  {actionLoading ? 'Completing...' : 'Confirm Completion'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
