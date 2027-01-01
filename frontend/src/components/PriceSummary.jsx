import { formatPrice } from '../utils/format.js';

const Row = ({ label, children }) => (
  <div className="d-flex justify-content-between mb-2">
    <dt className="fw-normal text-secondary">{label}</dt>
    <dd className="mb-0">{children}</dd>
  </div>
);

/** Totals of a quote or an order, with an optional action below them. */
export const PriceSummary = ({ totals, children }) => (
  <section className="card">
    <div className="card-body">
      <h2 className="h5 mb-3">Order summary</h2>
      <dl className="mb-0">
        <Row label="Subtotal">{formatPrice(totals.itemsPrice)}</Row>
        <Row label="Shipping">
          {totals.shippingPrice === 0
            ? 'Free'
            : formatPrice(totals.shippingPrice)}
        </Row>
        <Row label="Tax">{formatPrice(totals.taxPrice)}</Row>
        <hr />
        <Row label="Total">
          <strong>{formatPrice(totals.totalPrice)}</strong>
        </Row>
      </dl>
      {children}
    </div>
  </section>
);
