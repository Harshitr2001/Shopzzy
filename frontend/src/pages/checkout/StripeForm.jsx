import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js/pure';
import { useState } from 'react';
import toast from 'react-hot-toast';

const CardForm = ({ label, onPaid }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isPending, setIsPending] = useState(false);

  const pay = async event => {
    event.preventDefault();
    setIsPending(true);
    const { error } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
      confirmParams: { return_url: window.location.href },
    });
    // After a lost connection the card may already be charged. The server then only has to check it.
    const isAlreadyPaid = error?.payment_intent?.status === 'succeeded';
    if (error && !isAlreadyPaid) toast.error(error.message);
    else await onPaid();
    setIsPending(false);
  };

  return (
    <form onSubmit={pay}>
      <PaymentElement />
      <button
        type="submit"
        className="btn btn-primary w-100 mt-4"
        disabled={!stripe || !elements || isPending}
      >
        {isPending ? 'Please wait...' : label}
      </button>
    </form>
  );
};

export default function StripeForm({ checkout, ...props }) {
  const [stripe] = useState(() => loadStripe(checkout.publishableKey));
  return (
    <Elements stripe={stripe} options={{ clientSecret: checkout.clientSecret }}>
      <CardForm {...props} />
    </Elements>
  );
}
