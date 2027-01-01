import { createSlice } from '@reduxjs/toolkit';

const sessionSlice = createSlice({
  name: 'session',
  initialState: { token: null },
  reducers: {
    loggedIn: (state, { payload }) => {
      state.token = payload;
    },
    loggedOut: state => {
      state.token = null;
    },
  },
});

export const { loggedIn, loggedOut } = sessionSlice.actions;
export const sessionReducer = sessionSlice.reducer;
