import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import StarRating from '../components/StarRating';
import ServiceCard from '../components/ServiceCard';

export default function ProviderProfilePage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/providers/${id}`).then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" /></div>;
  if (!data) return <div className="p-10 text-center text-gray-400">Provider not found.</div>;

  const user = data.userId;
  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link to="/services" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">← Back</Link>

        {/* Header */}
        <div className="card p-8 mb-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {data.profileImage ? (
              <img src={data.profileImage} alt="" className="h-24 w-24 rounded-2xl object-cover" />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-700 text-3xl font-bold text-white">
                {user?.name?.[0] || 'P'}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <h1 className="text-2xl font-bold text-white">{user?.name}</h1>
                {data.isAvailable ? (
                  <span className="badge bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">Available</span>
                ) : (
                  <span className="badge bg-red-500/15 text-red-400 border border-red-500/20">Unavailable</span>
                )}
              </div>
              <StarRating rating={data.avgRating || 0} size="lg" />
              <p className="text-sm text-gray-400 mt-1">{data.totalReviews} reviews · {data.experience} years experience</p>
              {data.city && <p className="text-sm text-gray-400 mt-1">📍 {data.city}{data.area ? `, ${data.area}` : ''}</p>}
              {data.bio && <p className="text-gray-300 mt-3">{data.bio}</p>}

              {data.categories?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {data.categories.map(c => (
                    <span key={c._id} className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{c.name}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Services */}
          <div className="lg:col-span-2">
            {data.services?.length > 0 && (
              <div className="mb-6">
                <h2 className="section-title mb-4">Services Offered</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.services.map(s => <ServiceCard key={s._id} service={{ ...s, providerId: data }} />)}
                </div>
              </div>
            )}

            {/* Reviews */}
            {data.reviews?.length > 0 && (
              <div>
                <h2 className="section-title mb-4">Customer Reviews</h2>
                <div className="space-y-4">
                  {data.reviews.map(r => (
                    <div key={r._id} className="card p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-white">{r.customerId?.name || 'Anonymous'}</span>
                        <StarRating rating={r.rating} showNumber={false} />
                      </div>
                      {r.comment && <p className="text-sm text-gray-400">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Portfolio */}
          {data.portfolioImages?.length > 0 && (
            <div>
              <h2 className="section-title mb-4">Portfolio</h2>
              <div className="grid grid-cols-2 gap-2">
                {data.portfolioImages.slice(0, 6).map((img, i) => (
                  <img key={i} src={img} alt="" className="w-full h-28 rounded-xl object-cover" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
