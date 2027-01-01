import { useState } from 'react';
import Carousel from 'react-bootstrap/Carousel';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useParams } from 'react-router';
import { PageTitle } from '../components/PageTitle.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { QuantityPicker } from '../components/QuantityPicker.jsx';
import { QueryState } from '../components/QueryState.jsx';
import { Rating } from '../components/Rating.jsx';
import { ReviewForm } from '../components/ReviewForm.jsx';
import { useSession } from '../hooks/useSession.js';
import { api } from '../store/api.js';
import { itemAdded } from '../store/cartSlice.js';
import { formatCount, formatPrice } from '../utils/format.js';

const Gallery = ({ product }) => {
  const hasSeveral = product.images.length > 1;
  return (
    <Carousel
      interval={null}
      variant="dark"
      controls={hasSeveral}
      indicators={hasSeveral}
    >
      {product.images.map((image, index) => (
        <Carousel.Item key={image.public_id}>
          <ProductImage
            url={image.url}
            alt={`${product.name}, picture ${index + 1}`}
            className="rounded"
          />
        </Carousel.Item>
      ))}
    </Carousel>
  );
};

const AddToCart = ({ product }) => {
  const dispatch = useDispatch();
  const [quantity, setQuantity] = useState(1);

  if (product.stock === 0) {
    return <p className="text-danger fw-semibold">Out of stock</p>;
  }

  const addToCart = () => {
    dispatch(itemAdded({ product, quantity }));
    toast.success('Added to cart');
  };

  return (
    <>
      <p className="text-success fw-semibold">
        {product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
      </p>
      <div className="d-flex gap-3">
        <QuantityPicker
          label="Quantity"
          value={Math.min(quantity, product.stock)}
          max={product.stock}
          onChange={setQuantity}
        />
        <button
          type="button"
          className="btn btn-primary px-4"
          onClick={addToCart}
        >
          Add to cart
        </button>
      </div>
    </>
  );
};

const Reviews = ({ product }) => {
  const { user } = useSession();
  const location = useLocation();
  const ownReview = product.reviews.find(review => review.user === user?._id);

  return (
    <section className="row g-4 mt-4">
      <div className="col-lg-7">
        <h2 className="h4">Reviews</h2>
        {product.reviews.length === 0 && (
          <p className="text-secondary">No reviews yet.</p>
        )}
        {product.reviews.map(review => (
          <article key={review._id} className="border-bottom py-3">
            <Rating value={review.rating} />
            <p className="mb-1 text-break">{review.comment}</p>
            <p className="small text-secondary mb-0">by {review.name}</p>
          </article>
        ))}
      </div>
      <div className="col-lg-5">
        {user ? (
          <ReviewForm
            key={`${user._id}-${ownReview?._id}`}
            productId={product._id}
            ownReview={ownReview}
          />
        ) : (
          <p className="card card-body d-block">
            <Link to="/login" state={{ from: location }}>
              Log in
            </Link>{' '}
            to write a review.
          </p>
        )}
      </div>
    </section>
  );
};

export const ProductDetails = () => {
  const { id } = useParams();
  const query = api.useGetProductQuery(id);

  return (
    <QueryState query={query}>
      {product => (
        <>
          <div className="row g-4 g-lg-5">
            <div className="col-md-6">
              <Gallery key={product._id} product={product} />
            </div>
            <div className="col-md-6">
              <p className="text-secondary small mb-1">{product.category}</p>
              <PageTitle>{product.name}</PageTitle>
              <p>
                <Rating value={product.ratings} />{' '}
                <span className="text-secondary small">
                  {formatCount(product.numOfReviews, 'review')}
                </span>
              </p>
              <p className="h3">{formatPrice(product.price)}</p>
              <AddToCart key={product._id} product={product} />
              <hr className="my-4" />
              <h2 className="h6">Description</h2>
              <p className="product-description">{product.description}</p>
              <p className="text-secondary small">
                Sold by <strong>{product.seller}</strong>
              </p>
            </div>
          </div>
          <Reviews product={product} />
        </>
      )}
    </QueryState>
  );
};
