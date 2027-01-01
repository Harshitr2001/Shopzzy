import { formatDate } from '../utils/format.js';
import { OrderItems } from './OrderItems.jsx';
import { PageTitle } from './PageTitle.jsx';
import { PriceSummary } from './PriceSummary.jsx';
import { ShippingAddress } from './ShippingAddress.jsx';
import { StatusBadge } from './StatusBadge.jsx';

/** One order, for the customer and for the admin. Children go below the totals. */
export const OrderView = ({ order, children }) => (
  <>
    <PageTitle>{`Order ${order._id}`}</PageTitle>
    <div className="row g-4">
      <div className="col-lg-8 d-grid gap-4 align-content-start">
        <section className="card">
          <div className="card-body row g-3">
            <div className="col-sm-7">
              <h2 className="h5">Shipping</h2>
              <ShippingAddress
                name={order.user?.name ?? 'Deleted user'}
                shippingInfo={order.shippingInfo}
              />
            </div>
            <div className="col-sm-5">
              <h2 className="h5">Status</h2>
              <p className="mb-1">
                <StatusBadge status={order.orderStatus} />
              </p>
              <p className="text-secondary mb-0">
                Ordered on {formatDate(order.createdAt)}
                <br />
                {order.paidAt && order.paymentInfo.status === 'succeeded'
                  ? `Paid on ${formatDate(order.paidAt)}`
                  : 'Not paid'}
                {order.deliveredAt && (
                  <>
                    <br />
                    Delivered on {formatDate(order.deliveredAt)}
                  </>
                )}
              </p>
            </div>
          </div>
        </section>
        <section>
          <h2 className="h5">Items</h2>
          <OrderItems items={order.orderItems} />
        </section>
      </div>
      <div className="col-lg-4 d-grid gap-4 align-content-start">
        <PriceSummary totals={order} />
        {children}
      </div>
    </div>
  </>
);
