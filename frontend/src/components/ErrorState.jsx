import { getErrorMessage } from '../utils/errors.js';
import { Message } from './Message.jsx';

export const ErrorState = ({ error, onRetry }) => (
  <Message title="This did not work" text={getErrorMessage(error)} role="alert">
    {onRetry && (
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Try again
      </button>
    )}
  </Message>
);
