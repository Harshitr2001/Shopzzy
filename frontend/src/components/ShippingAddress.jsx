export const ShippingAddress = ({ name, shippingInfo }) => (
  <address className="mb-0">
    <strong>{name}</strong>
    <br />
    {shippingInfo.address}, {shippingInfo.city} {shippingInfo.postalCode},{' '}
    {shippingInfo.country}
    <br />
    Phone: {shippingInfo.phoneNo}
  </address>
);
