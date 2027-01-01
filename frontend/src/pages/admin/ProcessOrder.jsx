import { useParams } from 'react-router';
import { OrderView } from '../../components/OrderView.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { ORDER_STATUS } from '../../utils/constants.js';

const NEXT_STATUSES = {
  [ORDER_STATUS.processing]: [ORDER_STATUS.shipped, ORDER_STATUS.delivered],
  [ORDER_STATUS.shipped]: [ORDER_STATUS.delivered],
};

export const ProcessOrder = () => {
  const { id } = useParams();
  const [updateOrder, isPending] = useAction(api.useUpdateOrderMutation());

  return (
    <QueryState query={api.useGetOrderQuery(id)}>
      {order => (
        <OrderView order={order}>
          <section className="card card-body">
            <h2 className="h5">Process order</h2>
            <p className="small text-secondary text-break">
              Payment ID: {order.paymentInfo.id ?? 'none'}
            </p>
            <div className="d-grid gap-2">
              {NEXT_STATUSES[order.orderStatus]?.map(status => (
                <button
                  key={status}
                  type="button"
                  className="btn btn-primary"
                  disabled={isPending}
                  onClick={() => updateOrder({ id, status })}
                >
                  Mark as {status.toLowerCase()}
                </button>
              )) ?? <p className="mb-0">There is nothing left to do.</p>}
            </div>
          </section>
        </OrderView>
      )}
    </QueryState>
  );
};
