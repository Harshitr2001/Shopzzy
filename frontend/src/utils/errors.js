export const getErrorMessage = error =>
  error?.data?.message ?? 'The server could not be reached. Please try again.';
