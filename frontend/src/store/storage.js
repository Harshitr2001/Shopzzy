export const readStored = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const writeStored = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));
