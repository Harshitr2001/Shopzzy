import { Link } from 'react-router';
import { DataTable } from '../../components/DataTable.jsx';
import { PageTitle } from '../../components/PageTitle.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { api } from '../../store/api.js';
import { formatDate, formatPrice } from '../../utils/format.js';

const columns = [
  {
    label: 'Date',
    value: order => order.createdAt,
    render: order => formatDate(order.createdAt),
  },
  {
    label: 'Products',
    value: order => order.orderItems.map(item => item.name).join(', '),
  },
  {
    label: 'Amount',
    value: order => order.totalPrice,
    render: order => formatPrice(order.totalPrice),
  },
  {
    label: 'Status',
    value: order => order.orderStatus,
    render: order => <StatusBadge status={order.orderStatus} />,
  },
];

export const MyOrders = () => (
  <>
    <PageTitle>My orders</PageTitle>
    <QueryState query={api.useGetMyOrdersQuery()}>
      {orders => (
        <DataTable
          columns={columns}
          rows={orders}
          emptyText="You have not ordered anything yet."
          actions={order => (
            <Link
              to={`/order/${order._id}`}
              className="btn btn-outline-secondary btn-sm"
            >
              View
            </Link>
          )}
        />
      )}
    </QueryState>
  </>
);
