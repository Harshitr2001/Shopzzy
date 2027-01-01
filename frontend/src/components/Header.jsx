import Dropdown from 'react-bootstrap/Dropdown';
import { FaShoppingBag, FaShoppingCart } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router';
import { useSession } from '../hooks/useSession.js';
import { selectCartItems } from '../store/cartSlice.js';
import { loggedOut } from '../store/sessionSlice.js';
import { SearchForm } from './SearchForm.jsx';
import { UserAvatar } from './UserAvatar.jsx';

const AccountMenu = ({ user }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logout = () => {
    navigate('/');
    dispatch(loggedOut());
  };

  return (
    <Dropdown align="end">
      <Dropdown.Toggle variant="link" className="header-link">
        <UserAvatar user={user} />
        <span className="d-none d-md-inline">{user.name}</span>
        <span className="visually-hidden">Account menu</span>
      </Dropdown.Toggle>
      <Dropdown.Menu>
        {user.role === 'admin' && (
          <Dropdown.Item as={Link} to="/admin">
            Dashboard
          </Dropdown.Item>
        )}
        <Dropdown.Item as={Link} to="/orders/me">
          Orders
        </Dropdown.Item>
        <Dropdown.Item as={Link} to="/me">
          Profile
        </Dropdown.Item>
        <Dropdown.Divider />
        <Dropdown.Item as="button" className="text-danger" onClick={logout}>
          Logout
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export const Header = () => {
  const { user, isChecking } = useSession();
  const cartSize = useSelector(selectCartItems).length;

  return (
    <header className="site-header">
      <div className="container-xl site-header-content">
        <Link to="/" className="brand">
          <FaShoppingBag aria-hidden />
          Shopzzy
        </Link>
        <div className="site-header-search">
          <SearchForm />
        </div>
        <nav className="d-flex align-items-center gap-2" aria-label="Main">
          <Link to="/cart" className="header-link">
            <FaShoppingCart aria-hidden />
            <span className="d-none d-md-inline">Cart</span>
            <span className="cart-count" aria-label={`${cartSize} in cart`}>
              {cartSize}
            </span>
          </Link>
          {user && <AccountMenu user={user} />}
          {!user && !isChecking && (
            <Link to="/login" className="btn btn-dark btn-sm px-3">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};
