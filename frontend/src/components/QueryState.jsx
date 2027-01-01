import { ErrorState } from './ErrorState.jsx';
import { Loader } from './Loader.jsx';

/** Shows loading and error states for a query, then calls children with its data. */
export const QueryState = ({ query, children }) => {
  if (query.data === undefined && query.error) {
    return <ErrorState error={query.error} onRetry={query.refetch} />;
  }
  if (query.data === undefined) return <Loader />;
  return children(query.data);
};
