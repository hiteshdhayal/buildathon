const StarRating = ({ rating, size = 'sm', showNumber = true }) => {
  const sizeClass = size === 'lg' ? 'text-xl' : 'text-sm';
  return (
    <div className="flex items-center gap-1">
      <div className={`flex ${sizeClass}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-600'}>
            ★
          </span>
        ))}
      </div>
      {showNumber && <span className="text-sm text-gray-400">({rating?.toFixed(1) ?? '0.0'})</span>}
    </div>
  );
};

export default StarRating;
