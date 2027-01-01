import { Link } from 'react-router';
import { formatPrice } from '../utils/format.js';
import { ProductImage } from './ProductImage.jsx';

export const OrderItems = ({ items }) => (
  <ul className="list-group">
    {items.map(item => (
      <li key={item.product} className="list-group-item order-line">
        <ProductImage url={item.image} />
        <Link to={`/product/${item.product}`}>{item.name}</Link>
        <span className="text-secondary">
          {item.quantity} x {formatPrice(item.price)}
        </span>
        <strong>{formatPrice(item.quantity * item.price)}</strong>
      </li>
    ))}
  </ul>
);
