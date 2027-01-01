import { lazy } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router';
import { CheckoutSteps } from '../../components/CheckoutSteps.jsx';
import { Message } from '../../components/Message.jsx';
import { PageTitle } from '../../components/PageTitle.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { cartEmptied } from '../../store/cartSlice.js';
import { ORDER_STATUS } from '../../utils/constants.js';
import { formatPrice } from '../../utils/format.js';

// Stripe's script is loaded only when Stripe is used.
const StripeForm = lazy(() => import('./StripeForm.jsx'));

const TestForm = ({ label, isPending, onPaid }) => (
  <>
    <p className="alert alert-warning">
      <strong>Test mode.</strong> No Stripe keys are set, so no card is needed
      and no money moves.
    </p>
    <button
      type="button"
      className="btn btn-primary w-100"
      disabled={isPending}
      onClick={onPaid}
    >
      {label} (test)
    </button>
  </>
);

const Checkout = ({ order }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const query = api.useGetCheckoutQuery(order._id);
  const [confirmPayment, isPending] = useAction(
    api.useConfirmPaymentMutation()
  );

  const finish = async () => {
    const result = await confirmPayment(order._id);
    if (!result) return;
    dispatch(cartEmptied());
    navigate('/success', { replace: true, state: { orderId: order._id } });
  };

  const label = `Pay ${formatPrice(order.totalPrice)}`;
  return (
    <div className="card form-card">
      <div className="card-body p-4">
        <PageTitle>Payment</PageTitle>
        <QueryState query={query}>
          {checkout =>
            checkout.mode === 'stripe' ? (
              <StripeForm checkout={checkout} label={label} onPaid={finish} />
            ) : (
              <TestForm label={label} isPending={isPending} onPaid={finish} />
            )
          }
        </QueryState>
      </div>
    </div>
  );
};

export const Payment = () => {
  const { orderId } = useParams();
  const query = api.useGetOrderQuery(orderId);

  return (
    <>
      <CheckoutSteps current="Payment" />
      <QueryState query={query}>
        {order =>
          order.orderStatus === ORDER_STATUS.awaitingPayment ? (
            <Checkout order={order} />
          ) : (
            <Message
              title="Nothing to pay"
              text={`This order is ${order.orderStatus.toLowerCase()}.`}
            >
              <Link to={`/order/${order._id}`} className="btn btn-primary">
                View order
              </Link>
            </Message>
          )
        }
      </QueryState>
    </>
  );
};
