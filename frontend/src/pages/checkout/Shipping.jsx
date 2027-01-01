import { countries } from 'countries-list';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router';
import { CheckoutSteps } from '../../components/CheckoutSteps.jsx';
import { Field } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import {
  selectCartItems,
  selectShippingInfo,
  shippingSaved,
} from '../../store/cartSlice.js';
import { readFields } from '../../utils/forms.js';

const COUNTRY_NAMES = Object.values(countries)
  .map(country => country.name)
  .sort();

export default function Shipping() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const saved = useSelector(selectShippingInfo);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const submit = form => {
    dispatch(shippingSaved(readFields(form)));
    navigate('/confirm');
  };

  return (
    <>
      <CheckoutSteps current="Shipping" />
      <FormCard
        title="Shipping address"
        submitLabel="Continue"
        onSubmit={submit}
      >
        <Field
          label="Address"
          name="address"
          autoComplete="street-address"
          maxLength={200}
          defaultValue={saved.address}
          required
        />
        <Field
          label="City"
          name="city"
          autoComplete="address-level2"
          maxLength={100}
          defaultValue={saved.city}
          required
        />
        <Field
          label="Phone number"
          name="phoneNo"
          type="tel"
          autoComplete="tel"
          pattern="[+0-9][0-9\s\(\)\-]{5,}"
          title="At least 6 digits, with an optional + at the start"
          maxLength={20}
          defaultValue={saved.phoneNo}
          required
        />
        <Field
          label="Postal code"
          name="postalCode"
          autoComplete="postal-code"
          maxLength={12}
          defaultValue={saved.postalCode}
          required
        />
        <Field
          as="select"
          label="Country"
          name="country"
          autoComplete="country-name"
          defaultValue={saved.country ?? 'India'}
        >
          {COUNTRY_NAMES.map(name => (
            <option key={name}>{name}</option>
          ))}
        </Field>
      </FormCard>
    </>
  );
}
