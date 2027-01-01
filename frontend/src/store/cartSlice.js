import { createSlice } from '@reduxjs/toolkit';
import { loggedOut } from './sessionSlice.js';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], shippingInfo: {} },
  reducers: {
    itemAdded: (state, { payload: { product, quantity } }) => {
      const line = {
        product: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0]?.url,
        stock: product.stock,
      };
      const existing = state.items.find(item => item.product === line.product);
      const wanted = (existing?.quantity ?? 0) + quantity;
      line.quantity = Math.min(wanted, product.stock);

      if (existing) Object.assign(existing, line);
      else state.items.push(line);
    },
    quantityChanged: (state, { payload: { product, quantity } }) => {
      const item = state.items.find(line => line.product === product);
      if (item) item.quantity = quantity;
    },
    itemRemoved: (state, { payload }) => {
      state.items = state.items.filter(item => item.product !== payload);
    },
    cartEmptied: state => {
      state.items = [];
    },
    shippingSaved: (state, { payload }) => {
      state.shippingInfo = payload;
    },
  },
  extraReducers: builder =>
    builder.addCase(loggedOut, state => {
      state.shippingInfo = {};
    }),
});

export const {
  cartEmptied,
  itemAdded,
  itemRemoved,
  quantityChanged,
  shippingSaved,
} = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

export const selectCartItems = state => state.cart.items;
export const selectShippingInfo = state => state.cart.shippingInfo;
