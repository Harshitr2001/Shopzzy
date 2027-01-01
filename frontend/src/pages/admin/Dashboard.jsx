import { Link } from 'react-router';
import { PageTitle } from '../../components/PageTitle.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { api } from '../../store/api.js';
import { formatPrice } from '../../utils/format.js';

const StatCard = ({ label, value, to }) => (
  <div className="card stat-card">
    <div className="card-body">
      <p className="text-secondary mb-1">{label}</p>
      <p className="h2 mb-0">{value}</p>
      {to && (
        <Link to={to} className="small stretched-link">
          View details
        </Link>
      )}
    </div>
  </div>
);

export const Dashboard = () => {
  const query = api.useGetStatsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      <QueryState query={query}>
        {stats => (
          <div className="stat-grid">
            <StatCard
              label="Total sales"
              value={formatPrice(stats.totalSales)}
            />
            <StatCard
              label="Products"
              value={stats.products}
              to="/admin/products"
            />
            <StatCard label="Orders" value={stats.orders} to="/admin/orders" />
            <StatCard label="Users" value={stats.users} to="/admin/users" />
            <StatCard label="Out of stock" value={stats.outOfStock} />
          </div>
        )}
      </QueryState>
    </>
  );
};
