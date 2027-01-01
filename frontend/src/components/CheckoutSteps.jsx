const STEPS = ['Shipping', 'Confirm order', 'Payment'];

export const CheckoutSteps = ({ current }) => {
  const currentIndex = STEPS.indexOf(current);
  return (
    <ol className="checkout-steps" aria-label="Checkout steps">
      {STEPS.map((step, index) => (
        <li
          key={step}
          className={index <= currentIndex ? 'reached' : undefined}
          aria-current={index === currentIndex ? 'step' : undefined}
        >
          {step}
        </li>
      ))}
    </ol>
  );
};
