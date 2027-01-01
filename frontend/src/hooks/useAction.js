import toast from 'react-hot-toast';
import { getErrorMessage } from '../utils/errors.js';

/**
 * Wraps a mutation hook for a button or form. Shows the server's answer as a toast and returns it,
 * or returns null when the call failed.
 */
export const useAction = ([trigger, { isLoading }]) => {
  const run = async argument => {
    try {
      const result = await trigger(argument).unwrap();
      if (result.message) toast.success(result.message);
      return result;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return null;
    }
  };

  return [run, isLoading];
};
