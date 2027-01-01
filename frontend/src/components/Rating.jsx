import { FaRegStar, FaStar, FaStarHalfAlt } from 'react-icons/fa';

const iconFor = (star, value) => {
  if (value >= star - 0.25) return FaStar;
  return value >= star - 0.75 ? FaStarHalfAlt : FaRegStar;
};

export const Rating = ({ value }) => (
  <span
    className="rating"
    role="img"
    aria-label={`Rated ${value.toFixed(1)} out of 5`}
  >
    {[1, 2, 3, 4, 5].map(star => {
      const Icon = iconFor(star, value);
      return <Icon key={star} aria-hidden />;
    })}
  </span>
);
