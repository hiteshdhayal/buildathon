import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StarRating from '../components/StarRating';
import { useAuth } from '../context/AuthContext';

export default function ServiceDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/services/${id}`);
        setService(data.data);
        if (data.data.providerId?._id) {
          const r = await api.get(`/reviews/provider/${data.data.providerId._id}`);
          setReviews(r.data.data);
        }
      } catch { navigate('/services'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" /></div>;
  if (!service) return null;

  const provider = service.providerId;

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link to="/services" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          ← Back to Services
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image */}
            {service.images?.[0] ? (
              <img src={service.images[0]} alt={service.title} className="w-full rounded-2xl h-72 object-cover" />
            ) : (
              <div className="flex h-72 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-900/40 to-purple-900/40 text-6xl">🔧</div>
            )}

            <div className="card p-6">
              <div className="mb-3 flex flex-wrap gap-2">
                {service.categoryId && (
                  <span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{service.categoryId.name}</span>
                )}
                {service.city && <span className="badge bg-gray-700 text-gray-300">📍 {service.city}{service.area ? `, ${service.area}` : ''}</span>}
              </div>
              <h1 className="text-3xl font-bold text-white mb-3">{service.title}</h1>
              <p className="text-gray-400 leading-relaxed">{service.description}</p>
            </div>

            {/* Reviews */}
            {reviews.length > 0 && (
              <div className="card p-6">
                <h2 className="section-title mb-4">Customer Reviews ({reviews.length})</h2>
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r._id} className="border-b border-white/5 pb-4 last:border-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-white">{r.customerId?.name || 'Anonymous'}</span>
                        <StarRating rating={r.rating} showNumber={false} />
                      </div>
                      {r.comment && <p className="text-sm text-gray-400">{r.comment}</p>}
                      <p className="text-xs text-gray-600 mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Price + Book */}
            <div className="card p-6 sticky top-24">
              <div className="mb-4">
                <span className="text-4xl font-bold text-blue-400">₹{service.basePrice}</span>
                <span className="ml-2 text-gray-400">{service.priceUnit}</span>
              </div>

              {user?.role === 'customer' ? (
                <Link to={`/book/${service._id}`} className="btn-primary w-full">
                  Book Now
                </Link>
              ) : user ? (
                <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3 text-center text-sm text-yellow-400">
                  Only customers can book services
                </div>
              ) : (
                <Link to={`/login`} state={{ from: { pathname: `/book/${service._id}` } }} className="btn-primary w-full">
                  Login to Book
                </Link>
              )}
            </div>

            {/* Provider Info */}
            {provider && (
              <div className="card p-6">
                <h3 className="font-semibold text-white mb-4">About the Provider</h3>
                <div className="flex items-center gap-3 mb-3">
                  {provider.profileImage ? (
                    <img src={provider.profileImage} alt="" className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">
                      {provider.userId?.name?.[0] || 'P'}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-white">{provider.userId?.name}</p>
                    <StarRating rating={provider.avgRating || 0} size="sm" />
                  </div>
                </div>
                {provider.bio && <p className="text-sm text-gray-400 mb-3">{provider.bio}</p>}
                {provider.experience > 0 && <p className="text-sm text-gray-400">Experience: {provider.experience} years</p>}
                <Link to={`/providers/${provider._id}`} className="btn-secondary w-full mt-4 text-sm py-2">
                  View Full Profile
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
