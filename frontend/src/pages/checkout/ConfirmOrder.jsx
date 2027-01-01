import { useSelector } from 'react-redux';
import { Link, Navigate, useNavigate } from 'react-router';
import { CheckoutSteps } from '../../components/CheckoutSteps.jsx';
import { Message } from '../../components/Message.jsx';
import { OrderItems } from '../../components/OrderItems.jsx';
import { PageTitle } from '../../components/PageTitle.jsx';
import { PriceSummary } from '../../components/PriceSummary.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { ShippingAddress } from '../../components/ShippingAddress.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useSession } from '../../hooks/useSession.js';
import { api } from '../../store/api.js';
import { selectCartItems, selectShippingInfo } from '../../store/cartSlice.js';

export const ConfirmOrder = () => {
  const navigate = useNavigate();
  const { user } = useSession();
  const shippingInfo = useSelector(selectShippingInfo);
  const items = useSelector(selectCartItems).map(({ product, quantity }) => ({
    product,
    quantity,
  }));
  const [createOrder, isPending] = useAction(api.useCreateOrderMutation());

  // Prices come from the server, because the cart may have been filled days ago.
  const query = api.useGetQuoteQuery(items, {
    skip: items.length === 0,
    refetchOnMountOrArgChange: true,
  });

  if (items.length === 0) return <Navigate to="/cart" replace />;
  if (!shippingInfo.address) return <Navigate to="/shipping" replace />;

  const placeOrder = async () => {
    const result = await createOrder({ items, shippingInfo });
    if (result) navigate(`/payment/${result.order._id}`);
  };

  const isCartProblem = query.error?.status === 409;

  return (
    <>
      <CheckoutSteps current="Confirm order" />
      <PageTitle>Confirm order</PageTitle>
      {isCartProblem ? (
        <Message
          title="Please check your cart"
          text={query.error.data.message}
          role="alert"
        >
          <Link to="/cart" className="btn btn-primary">
            Back to cart
          </Link>
        </Message>
      ) : (
        <QueryState query={query}>
          {quote => (
            <div className="row g-4">
              <div className="col-lg-8 d-grid gap-4 align-content-start">
                <section className="card card-body">
                  <h2 className="h5">Ship to</h2>
                  <ShippingAddress
                    name={user.name}
                    shippingInfo={shippingInfo}
                  />
                  <Link to="/shipping" className="small mt-2">
                    Change address
                  </Link>
                </section>
                <section>
                  <h2 className="h5">Items</h2>
                  <OrderItems items={quote.orderItems} />
                </section>
              </div>
              <div className="col-lg-4">
                <PriceSummary totals={quote}>
                  <button
                    type="button"
                    className="btn btn-primary w-100 mt-3"
                    disabled={isPending || query.isFetching}
                    onClick={placeOrder}
                  >
                    Proceed to payment
                  </button>
                </PriceSummary>
              </div>
            </div>
          )}
        </QueryState>
      )}
    </>
  );
};
