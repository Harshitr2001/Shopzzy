import { Link, useParams } from 'react-router';
import { OrderView } from '../../components/OrderView.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { api } from '../../store/api.js';
import { ORDER_STATUS } from '../../utils/constants.js';

export const OrderDetails = () => {
  const { id } = useParams();

  return (
    <QueryState query={api.useGetOrderQuery(id)}>
      {order => (
        <OrderView order={order}>
          {order.orderStatus === ORDER_STATUS.awaitingPayment && (
            <div>
              <Link to={`/payment/${id}`} className="btn btn-primary w-100">
                Complete payment
              </Link>
              <p className="small text-secondary mt-2 mb-0">
                Your items are held for 30 minutes after ordering.
              </p>
            </div>
          )}
        </OrderView>
      )}
    </QueryState>
  );
};
