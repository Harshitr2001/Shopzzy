import { FaCheckCircle } from 'react-icons/fa';
import { Link, Navigate, useLocation } from 'react-router';
import { Message } from '../../components/Message.jsx';

export const OrderSuccess = () => {
  const orderId = useLocation().state?.orderId;
  if (!orderId) return <Navigate to="/orders/me" replace />;

  return (
    <>
      <title>Order placed | Shopzzy</title>
      <Message
        icon={
          <FaCheckCircle className="message-icon text-success" aria-hidden />
        }
        title="Your order has been placed"
        text="Thank you. We have received your payment."
      >
        <Link to={`/order/${orderId}`} className="btn btn-primary">
          View order
        </Link>
      </Message>
    </>
  );
};
