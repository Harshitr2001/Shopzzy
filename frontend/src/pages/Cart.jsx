import { FaShoppingCart, FaTrash } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { Message } from '../components/Message.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { QuantityPicker } from '../components/QuantityPicker.jsx';
import {
  itemRemoved,
  quantityChanged,
  selectCartItems,
} from '../store/cartSlice.js';
import { formatCount, formatPrice } from '../utils/format.js';

const CartLine = ({ item }) => {
  const dispatch = useDispatch();
  return (
    <li className="list-group-item cart-line">
      <ProductImage url={item.image} />
      <div>
        <Link to={`/product/${item.product}`}>{item.name}</Link>
        <p className="mb-0 text-secondary">{formatPrice(item.price)}</p>
      </div>
      <QuantityPicker
        label={`Quantity of ${item.name}`}
        value={item.quantity}
        max={item.stock}
        onChange={quantity =>
          dispatch(quantityChanged({ product: item.product, quantity }))
        }
      />
      <button
        type="button"
        className="btn btn-outline-danger"
        aria-label={`Remove ${item.name}`}
        onClick={() => dispatch(itemRemoved(item.product))}
      >
        <FaTrash aria-hidden />
      </button>
    </li>
  );
};

export const Cart = () => {
  const items = useSelector(selectCartItems);

  if (items.length === 0) {
    return (
      <>
        <title>Your cart | Shopzzy</title>
        <Message
          icon={<FaShoppingCart className="message-icon" aria-hidden />}
          title="Your cart is empty"
          text="Products you add will show up here."
        >
          <Link to="/" className="btn btn-primary">
            Browse products
          </Link>
        </Message>
      </>
    );
  }

  const units = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  return (
    <>
      <PageTitle>Your cart</PageTitle>
      <div className="row g-4">
        <div className="col-lg-8">
          <ul className="list-group">
            {items.map(item => (
              <CartLine key={item.product} item={item} />
            ))}
          </ul>
        </div>
        <div className="col-lg-4">
          <section className="card card-body">
            <h2 className="h5">Order summary</h2>
            <p className="d-flex justify-content-between mb-1">
              <span className="text-secondary">
                {formatCount(units, 'unit')}
              </span>
              <strong>{formatPrice(subtotal)}</strong>
            </p>
            <p className="small text-secondary">
              Tax and shipping are added in the next steps.
            </p>
            <Link to="/shipping" className="btn btn-primary">
              Check out
            </Link>
          </section>
        </div>
      </div>
    </>
  );
};
