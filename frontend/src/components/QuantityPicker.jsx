export const QuantityPicker = ({ value, max, onChange, label }) => (
  <div className="input-group quantity" role="group" aria-label={label}>
    <button
      type="button"
      className="btn btn-outline-secondary"
      aria-label="Decrease quantity"
      disabled={value <= 1}
      onClick={() => onChange(value - 1)}
    >
      -
    </button>
    <output className="form-control text-center">{value}</output>
    <button
      type="button"
      className="btn btn-outline-secondary"
      aria-label="Increase quantity"
      disabled={value >= max}
      onClick={() => onChange(value + 1)}
    >
      +
    </button>
  </div>
);
