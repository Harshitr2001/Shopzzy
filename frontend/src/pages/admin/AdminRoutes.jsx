import {
  FaBoxOpen,
  FaPlus,
  FaShoppingBasket,
  FaStar,
  FaTachometerAlt,
  FaUsers,
} from 'react-icons/fa';
import { NavLink, Route, Routes } from 'react-router';
import { NotFound } from '../NotFound.jsx';
import { Dashboard } from './Dashboard.jsx';
import { NewProduct } from './NewProduct.jsx';
import { Orders } from './Orders.jsx';
import { ProcessOrder } from './ProcessOrder.jsx';
import { Products } from './Products.jsx';
import { Reviews } from './Reviews.jsx';
import { UpdateProduct } from './UpdateProduct.jsx';
import { UpdateUser } from './UpdateUser.jsx';
import { Users } from './Users.jsx';

const LINKS = [
  { to: '/admin', label: 'Dashboard', Icon: FaTachometerAlt },
  { to: '/admin/products', label: 'Products', Icon: FaBoxOpen },
  { to: '/admin/product', label: 'New product', Icon: FaPlus },
  { to: '/admin/orders', label: 'Orders', Icon: FaShoppingBasket },
  { to: '/admin/users', label: 'Users', Icon: FaUsers },
  { to: '/admin/reviews', label: 'Reviews', Icon: FaStar },
];

export default function AdminRoutes() {
  return (
    <div className="row g-4">
      <div className="col-lg-2">
        <nav className="admin-nav" aria-label="Admin">
          {LINKS.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end>
              <Icon aria-hidden /> {label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="col-lg-10">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="product" element={<NewProduct />} />
          <Route path="product/:id" element={<UpdateProduct />} />
          <Route path="orders" element={<Orders />} />
          <Route path="order/:id" element={<ProcessOrder />} />
          <Route path="users" element={<Users />} />
          <Route path="user/:id" element={<UpdateUser />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
}
