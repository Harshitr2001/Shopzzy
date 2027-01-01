const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  trailingZeroDisplay: 'stripIfInteger',
});

const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });

export const formatPrice = amount => rupees.format(amount);
export const formatDate = value => date.format(new Date(value));
export const formatCount = (count, noun) =>
  `${count} ${noun}${count === 1 ? '' : 's'}`;
