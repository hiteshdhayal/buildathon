import { Link } from 'react-router-dom';
import { MapPin, Image as ImageIcon } from 'lucide-react';
import StarRating from './StarRating';

const ServiceCard = ({ service }) => {
  const provider = service.providerId;
  const category = service.categoryId;

  return (
    <Link to={`/services/${service._id}`} className="card-hover group block p-5 h-full bg-[#EAE0D5] border-[#8A6B52]/20 rounded-[1.5rem]">
      <div className="relative overflow-hidden rounded-xl mb-5">
        {service.images?.[0] ? (
          <img
            src={service.images[0]}
            alt={service.title}
            className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-48 w-full items-center justify-center bg-gradient-to-br from-[#8A6B52]/10 to-[#6B503B]/10 border border-[#8A6B52]/10 transition-transform duration-500 group-hover:scale-105">
            {category?.icon ? <img src={category.icon} alt="" className="h-16 w-16 opacity-60" /> : <ImageIcon className="w-12 h-12 text-[#8A6B52]/50" />}
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          {category && (
            <span className="badge bg-[#F5F0E6]/90 backdrop-blur-md text-[#6B503B] border border-[#8A6B52]/20 shadow-sm">
              {category.name}
            </span>
          )}
        </div>
      </div>

      <h3 className="mb-2 line-clamp-1 text-lg font-bold text-[#2C2420] group-hover:text-[#8A6B52] transition-colors">{service.title}</h3>
      <p className="mb-4 line-clamp-2 text-sm text-[#5C4A42] leading-relaxed font-medium">{service.description}</p>

      <div className="flex items-end justify-between mt-auto">
        <div>
          <span className="text-sm text-[#8A6B52] block mb-0.5 font-medium">Starting at</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-[#2C2420] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#8A6B52] group-hover:to-[#6B503B] transition-all">₹{service.basePrice}</span>
            <span className="text-sm text-[#5C4A42] font-medium">/{service.priceUnit}</span>
          </div>
        </div>
        {provider && (
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5 text-sm text-[#4A3C31] bg-white/50 px-2 py-1 rounded-lg border border-[#8A6B52]/10">
              <StarRating rating={provider.avgRating || 0} showNumber={false} size="sm" />
              <span className="font-bold">{provider.avgRating?.toFixed(1) || '0.0'}</span>
            </div>
            {service.city && (
              <p className="flex items-center gap-1 text-xs text-[#6B503B] mt-1 font-medium">
                <MapPin className="w-3 h-3" />
                {service.city}{service.area ? `, ${service.area}` : ''}
              </p>
            )}
          </div>
        )}
      </div>
    </Link>
  );
};

export default ServiceCard;
