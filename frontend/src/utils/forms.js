/** Reads a form, leaving out file inputs where nothing was chosen. */
export const readFormData = form => {
  const data = new FormData(form);
  for (const [name, value] of [...data]) {
    if (value instanceof File && value.size === 0) data.delete(name);
  }
  return data;
};

export const readFields = form => Object.fromEntries(new FormData(form));
