import { useSelector } from 'react-redux';
import { api } from '../store/api.js';

/** The logged-in user. isChecking is true until the stored token has been tried. */
export const useSession = () => {
  const token = useSelector(state => state.session.token);
  const { data, error, refetch } = api.useGetMeQuery(undefined, {
    skip: !token,
  });
  const user = token ? data : undefined;

  return {
    user,
    isChecking: Boolean(token) && !user && !error,
    error: token && !user ? error : undefined,
    retry: refetch,
  };
};
