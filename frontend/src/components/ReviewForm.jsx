import { useState } from 'react';
import { FaStar } from 'react-icons/fa';
import { useAction } from '../hooks/useAction.js';
import { api } from '../store/api.js';
import { readFields } from '../utils/forms.js';
import { Field } from './Field.jsx';

export const ReviewForm = ({ productId, ownReview }) => {
  const [rating, setRating] = useState(ownReview?.rating ?? 0);
  const [saveReview, isPending] = useAction(api.useSaveReviewMutation());

  const submit = event => {
    event.preventDefault();
    saveReview({ productId, ...readFields(event.currentTarget) });
  };

  return (
    <form className="card card-body" onSubmit={submit}>
      <h3 className="h6">
        {ownReview ? 'Change your review' : 'Write a review'}
      </h3>
      <fieldset className="star-input mb-2">
        <legend className="visually-hidden">Rating</legend>
        {[1, 2, 3, 4, 5].map(star => (
          <label key={star} className={star <= rating ? 'chosen' : undefined}>
            <input
              type="radio"
              name="rating"
              value={star}
              checked={star === rating}
              onChange={() => setRating(star)}
              required
            />
            <FaStar aria-hidden />
            <span className="visually-hidden">{`${star} of 5`}</span>
          </label>
        ))}
      </fieldset>
      <Field
        as="textarea"
        label="Comment"
        name="comment"
        rows="3"
        maxLength={1000}
        defaultValue={ownReview?.comment}
        required
      />
      <button type="submit" className="btn btn-primary" disabled={isPending}>
        {ownReview ? 'Update review' : 'Submit review'}
      </button>
    </form>
  );
};
