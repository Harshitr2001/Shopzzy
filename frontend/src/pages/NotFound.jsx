import { Link } from 'react-router';
import { Message } from '../components/Message.jsx';

export const NotFound = () => (
  <>
    <title>Page not found | Shopzzy</title>
    <Message title="Page not found" text="This page does not exist.">
      <Link to="/" className="btn btn-primary">
        Go to the shop
      </Link>
    </Message>
  </>
);
