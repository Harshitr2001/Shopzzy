import { Link } from 'react-router';
import { formatCount, formatPrice } from '../utils/format.js';
import { ProductImage } from './ProductImage.jsx';
import { Rating } from './Rating.jsx';

export const ProductCard = ({ product }) => (
  <article className="card h-100 product-card">
    <ProductImage url={product.images[0]?.url} />
    <div className="card-body d-flex flex-column">
      <h2 className="h6">
        <Link to={`/product/${product._id}`} className="stretched-link">
          {product.name}
        </Link>
      </h2>
      <div className="small text-secondary mt-auto">
        <Rating value={product.ratings} />{' '}
        <span className="text-nowrap">
          {formatCount(product.numOfReviews, 'review')}
        </span>
      </div>
      <p className="h5 mt-2 mb-0">{formatPrice(product.price)}</p>
      {product.stock === 0 && (
        <p className="small text-danger mb-0">Out of stock</p>
      )}
    </div>
  </article>
);
