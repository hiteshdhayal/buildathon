import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const STATUS_STEPS = ['Requested', 'Confirmed', 'In-progress', 'Completed'];

export default function BookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showReschedule, setShowReschedule] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [reschedule, setReschedule] = useState({ scheduledDate: '', scheduledTime: '' });
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [cancelReason, setCancelReason] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const fetchBooking = () => {
    api.get(`/bookings/${id}`).then(r => setBooking(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchBooking(); }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setActionLoading(true);
    try {
      await api.put(`/bookings/${id}/cancel`, { cancelReason });
      fetchBooking();
    } catch (err) { setError(err.response?.data?.message || 'Failed to cancel.'); }
    finally { setActionLoading(false); }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.put(`/bookings/${id}/reschedule`, reschedule);
      setShowReschedule(false);
      fetchBooking();
    } catch (err) { setError(err.response?.data?.message || 'Failed to reschedule.'); }
    finally { setActionLoading(false); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.post('/reviews', { bookingId: id, rating: review.rating, comment: review.comment });
      setReviewSubmitted(true);
      setShowReview(false);
    } catch (err) { setError(err.response?.data?.message || 'Failed to submit review.'); }
    finally { setActionLoading(false); }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" /></div>;
  if (!booking) return <div className="p-10 text-center text-gray-400">Booking not found.</div>;

  const stepIdx = STATUS_STEPS.indexOf(booking.status);
  const canCancel = ['Requested', 'Confirmed'].includes(booking.status);
  const canReschedule = ['Requested', 'Confirmed'].includes(booking.status);
  const canReview = booking.status === 'Completed' && !reviewSubmitted;

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/bookings" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">← My Bookings</Link>

        {error && <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

        <div className="space-y-6">
          {/* Status Header */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{booking.serviceId?.title}</h1>
                <p className="text-gray-400 mt-1">Booking #{booking._id.slice(-8).toUpperCase()}</p>
              </div>
              <StatusBadge status={booking.status} />
            </div>

            {/* Timeline */}
            {booking.status !== 'Cancelled' && (
              <div className="flex items-center gap-2 mt-4">
                {STATUS_STEPS.map((s, i) => (
                  <div key={s} className="flex items-center gap-2 flex-1">
                    <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${i <= stepIdx ? 'bg-blue-600 text-white' : 'bg-white/10 text-gray-500'}`}>
                      {i < stepIdx ? '✓' : i + 1}
                    </div>
                    <span className={`hidden text-xs sm:block ${i <= stepIdx ? 'text-blue-400' : 'text-gray-600'}`}>{s}</span>
                    {i < STATUS_STEPS.length - 1 && <div className={`h-0.5 flex-1 ${i < stepIdx ? 'bg-blue-600' : 'bg-white/10'}`} />}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="card p-6">
              <h2 className="section-title mb-4">Booking Details</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-400">Date</span><span className="text-white">{new Date(booking.scheduledDate).toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric'})}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Time</span><span className="text-white">{booking.scheduledTime}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Price</span><span className="text-blue-400 font-semibold">₹{booking.priceSnapshot?.basePrice} <span className="text-gray-400 font-normal">/{booking.priceSnapshot?.priceUnit}</span></span></div>
                {booking.notes && <div><span className="text-gray-400">Notes: </span><span className="text-white">{booking.notes}</span></div>}
                {booking.cancelReason && <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400">Cancelled: {booking.cancelReason}</div>}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="section-title mb-4">Service Address</h2>
              <p className="text-white">{booking.address?.street}</p>
              <p className="text-gray-400">{booking.address?.area}, {booking.address?.city}</p>

              <h2 className="section-title mt-4 mb-3">Provider</h2>
              <p className="text-white">{booking.providerId?.userId?.name || 'N/A'}</p>
              <p className="text-gray-400 text-sm">{booking.providerId?.userId?.phone}</p>
            </div>
          </div>

          {/* Work Notes */}
          {booking.workNotes && (
            <div className="card p-6">
              <h2 className="section-title mb-3">Work Notes</h2>
              <p className="text-gray-300">{booking.workNotes}</p>
            </div>
          )}

          {/* Before/After Images */}
          {(booking.beforeImages?.length > 0 || booking.afterImages?.length > 0) && (
            <div className="card p-6">
              <h2 className="section-title mb-4">Work Photos</h2>
              {booking.beforeImages?.length > 0 && (
                <div className="mb-4"><p className="text-sm text-gray-400 mb-2">Before</p>
                  <div className="flex gap-2 flex-wrap">{booking.beforeImages.map((img,i) => <img key={i} src={img} alt="before" className="h-24 w-24 rounded-lg object-cover" />)}</div>
                </div>
              )}
              {booking.afterImages?.length > 0 && (
                <div><p className="text-sm text-gray-400 mb-2">After</p>
                  <div className="flex gap-2 flex-wrap">{booking.afterImages.map((img,i) => <img key={i} src={img} alt="after" className="h-24 w-24 rounded-lg object-cover" />)}</div>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          {(canCancel || canReschedule || canReview) && (
            <div className="card p-6">
              <h2 className="section-title mb-4">Actions</h2>
              <div className="flex flex-wrap gap-3">
                {canReschedule && <button onClick={() => setShowReschedule(!showReschedule)} className="btn-secondary text-sm py-2 px-4">📅 Reschedule</button>}
                {canCancel && <button onClick={handleCancel} disabled={actionLoading} className="btn-danger text-sm py-2 px-4">✕ Cancel Booking</button>}
                {canReview && <button onClick={() => setShowReview(!showReview)} className="btn-success text-sm py-2 px-4">⭐ Leave Review</button>}
              </div>

              {showReschedule && (
                <form onSubmit={handleReschedule} className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">New Date</label>
                    <input className="input-field" type="date" min={new Date().toISOString().split('T')[0]} value={reschedule.scheduledDate} onChange={e => setReschedule({...reschedule, scheduledDate: e.target.value})} required />
                  </div>
                  <div>
                    <label className="label">New Time</label>
                    <input className="input-field" type="time" value={reschedule.scheduledTime} onChange={e => setReschedule({...reschedule, scheduledTime: e.target.value})} required />
                  </div>
                  <button type="submit" className="btn-primary text-sm col-span-2" disabled={actionLoading}>Confirm Reschedule</button>
                </form>
              )}

              {showReview && (
                <form onSubmit={handleReview} className="mt-4 space-y-3">
                  <div>
                    <label className="label">Rating</label>
                    <div className="flex gap-2">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} type="button" onClick={() => setReview({...review, rating: s})}
                          className={`text-2xl transition-transform hover:scale-110 ${s <= review.rating ? 'text-yellow-400' : 'text-gray-600'}`}>★</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="label">Comment</label>
                    <textarea className="input-field resize-none" rows={3} placeholder="Share your experience..." value={review.comment} onChange={e => setReview({...review, comment: e.target.value})} />
                  </div>
                  <button type="submit" className="btn-success text-sm" disabled={actionLoading}>Submit Review</button>
                </form>
              )}

              {reviewSubmitted && (
                <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">✓ Review submitted successfully!</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
