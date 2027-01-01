const TAX_PERCENT = 5;
const SHIPPING_FEE = 25;
const FREE_SHIPPING_ABOVE = 200;

// Sums are done in paise, so rupee fractions never pick up floating point errors.
export const toPaise = rupees => Math.round(rupees * 100);
const toRupees = paise => paise / 100;

export const calculateTotals = items => {
  const itemsPaise = items.reduce(
    (sum, item) => sum + toPaise(item.price) * item.quantity,
    0
  );
  const taxPaise = Math.round((itemsPaise * TAX_PERCENT) / 100);
  const shippingPaise =
    itemsPaise > toPaise(FREE_SHIPPING_ABOVE) ? 0 : toPaise(SHIPPING_FEE);

  return {
    itemsPrice: toRupees(itemsPaise),
    taxPrice: toRupees(taxPaise),
    shippingPrice: toRupees(shippingPaise),
    totalPrice: toRupees(itemsPaise + taxPaise + shippingPaise),
  };
};
