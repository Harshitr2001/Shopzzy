import { ORDER_STATUS } from '../utils/constants.js';

const colours = {
  [ORDER_STATUS.awaitingPayment]: 'text-bg-warning',
  [ORDER_STATUS.processing]: 'text-bg-info',
  [ORDER_STATUS.shipped]: 'text-bg-primary',
  [ORDER_STATUS.delivered]: 'text-bg-success',
  [ORDER_STATUS.cancelled]: 'text-bg-secondary',
};

export const StatusBadge = ({ status }) => (
  <span className={`badge ${colours[status]}`}>{status}</span>
);
