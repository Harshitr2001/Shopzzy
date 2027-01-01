import { DataTable } from '../../components/DataTable.jsx';
import { PageTitle } from '../../components/PageTitle.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { RowActions } from '../../components/RowActions.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { formatDate, formatPrice } from '../../utils/format.js';

const columns = [
  { label: 'Order', value: order => order._id },
  {
    label: 'Date',
    value: order => order.createdAt,
    render: order => formatDate(order.createdAt),
  },
  { label: 'Customer', value: order => order.user?.name ?? 'Deleted user' },
  { label: 'Products', value: order => order.orderItems.length },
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

export const Orders = () => {
  const [deleteOrder] = useAction(api.useDeleteOrderMutation());

  return (
    <>
      <PageTitle>All orders</PageTitle>
      <QueryState query={api.useGetAdminOrdersQuery()}>
        {orders => (
          <DataTable
            columns={columns}
            rows={orders}
            emptyText="There are no orders yet."
            actions={order => (
              <RowActions
                name={`order ${order._id}`}
                editPath={`/admin/order/${order._id}`}
                warning="The order disappears for the customer too and no longer counts towards sales. A payment is not refunded."
                onDelete={() => deleteOrder(order._id)}
              />
            )}
          />
        )}
      </QueryState>
    </>
  );
};
