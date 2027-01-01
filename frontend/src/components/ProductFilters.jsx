import { useState } from 'react';
import { CATEGORIES } from '../utils/constants.js';
import { Rating } from './Rating.jsx';

const Option = ({ isActive, onClick, children }) => (
  <button
    type="button"
    className="filter-option"
    aria-pressed={isActive}
    onClick={onClick}
  >
    {children}
  </button>
);

/** onChange receives only the filters that changed. An empty value removes a filter. */
export const ProductFilters = ({ filters, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const applyPrice = event => {
    event.preventDefault();
    onChange(Object.fromEntries(new FormData(event.currentTarget)));
  };

  return (
    <aside aria-label="Filters">
      <button
        type="button"
        className="btn btn-outline-secondary w-100 d-lg-none"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? 'Hide filters' : 'Show filters'}
      </button>
      <div className={`filters d-lg-grid ${isOpen ? '' : 'd-none'}`}>
        <form
          key={`${filters.minPrice}-${filters.maxPrice}`}
          onSubmit={applyPrice}
        >
          <h2 className="h6">Price (₹)</h2>
          <div className="input-group input-group-sm">
            <input
              type="number"
              name="minPrice"
              className="form-control"
              placeholder="Min"
              aria-label="Minimum price"
              min="0"
              max="1000000"
              defaultValue={filters.minPrice}
            />
            <input
              type="number"
              name="maxPrice"
              className="form-control"
              placeholder="Max"
              aria-label="Maximum price"
              min="0"
              max="1000000"
              defaultValue={filters.maxPrice}
            />
            <button type="submit" className="btn btn-primary">
              Go
            </button>
          </div>
        </form>

        <section>
          <h2 className="h6">Category</h2>
          <div className="filter-options">
            <Option
              isActive={!filters.category}
              onClick={() => onChange({ category: '' })}
            >
              All
            </Option>
            {CATEGORIES.map(category => (
              <Option
                key={category}
                isActive={filters.category === category}
                onClick={() => onChange({ category })}
              >
                {category}
              </Option>
            ))}
          </div>
        </section>

        <section>
          <h2 className="h6">Rating</h2>
          <div className="filter-options">
            <Option
              isActive={!filters.rating}
              onClick={() => onChange({ rating: '' })}
            >
              Any
            </Option>
            {[4, 3, 2].map(rating => (
              <Option
                key={rating}
                isActive={filters.rating === String(rating)}
                onClick={() => onChange({ rating })}
              >
                <Rating value={rating} /> and up
              </Option>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
};
