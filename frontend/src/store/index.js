import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { api } from './api.js';
import { cartReducer } from './cartSlice.js';
import { loggedOut, sessionReducer } from './sessionSlice.js';
import { readStored, writeStored } from './storage.js';

// One person's orders must not stay in memory for the next person who logs in.
const sessionListener = createListenerMiddleware();
sessionListener.startListening({
  actionCreator: loggedOut,
  effect: (_, { dispatch }) => {
    dispatch(api.util.resetApiState());
  },
});

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    cart: cartReducer,
    [api.reducerPath]: api.reducer,
  },
  preloadedState: {
    session: { token: localStorage.getItem('token') },
    cart: {
      items: readStored('cartItems', []),
      shippingInfo: readStored('shippingInfo', {}),
    },
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware()
      .prepend(sessionListener.middleware)
      .concat(api.middleware),
});

let saved = store.getState();
store.subscribe(() => {
  const { session, cart } = store.getState();
  if (session !== saved.session) {
    if (session.token) localStorage.setItem('token', session.token);
    else localStorage.removeItem('token');
  }
  if (cart !== saved.cart) {
    writeStored('cartItems', cart.items);
    writeStored('shippingInfo', cart.shippingInfo);
  }
  saved = { session, cart };
});
