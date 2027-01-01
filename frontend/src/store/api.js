import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { loggedIn, loggedOut } from './sessionSlice.js';

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

const request = fetchBaseQuery({
  baseUrl: `${API_URL}/api/v1`,
  prepareHeaders: (headers, { getState }) => {
    const { token } = getState().session;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

/** Logs out when the server no longer accepts the stored token. */
const requestWithSession = async (args, store, options) => {
  const { token } = store.getState().session;
  const result = await request(args, store, options);
  const isCurrent = token && token === store.getState().session.token;
  if (result.error?.status === 401 && isCurrent) store.dispatch(loggedOut());
  return result;
};

const storeToken = async (_, { dispatch, queryFulfilled }) => {
  try {
    const { data } = await queryFulfilled;
    dispatch(loggedIn(data.token));
  } catch {
    // The form that sent the request shows the error.
  }
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: requestWithSession,
  tagTypes: ['Me', 'Product', 'Order', 'User'],
  endpoints: build => ({
    login: build.mutation({
      query: body => ({ url: '/login', method: 'POST', body }),
      onQueryStarted: storeToken,
    }),
    register: build.mutation({
      query: body => ({ url: '/register', method: 'POST', body }),
    }),
    verifyEmail: build.mutation({
      query: token => ({ url: '/verifyUser', method: 'POST', body: { token } }),
      invalidatesTags: ['Me'],
    }),
    forgotPassword: build.mutation({
      query: body => ({ url: '/password/forgot', method: 'POST', body }),
    }),
    resetPassword: build.mutation({
      query: ({ token, password }) => ({
        url: `/password/reset/${encodeURIComponent(token)}`,
        method: 'PUT',
        body: { password },
      }),
    }),
    changePassword: build.mutation({
      query: body => ({ url: '/password/update', method: 'PUT', body }),
      onQueryStarted: storeToken,
    }),
    getMe: build.query({
      query: () => '/me',
      transformResponse: response => response.user,
      providesTags: ['Me'],
    }),
    updateProfile: build.mutation({
      query: body => ({ url: '/me/update', method: 'PUT', body }),
      invalidatesTags: ['Me', 'User'],
    }),

    getProducts: build.query({
      query: params => ({ url: '/products', params }),
      providesTags: ['Product'],
    }),
    getProduct: build.query({
      query: id => `/product/${id}`,
      transformResponse: response => response.product,
      providesTags: ['Product'],
    }),
    saveReview: build.mutation({
      query: body => ({ url: '/review', method: 'PUT', body }),
      invalidatesTags: ['Product'],
    }),

    getQuote: build.query({
      query: items => ({
        url: '/order/quote',
        method: 'POST',
        body: { items },
      }),
      transformResponse: response => response.quote,
      keepUnusedDataFor: 0,
    }),
    // Ordering changes stock, also when it fails because someone else was faster.
    createOrder: build.mutation({
      query: body => ({ url: '/order/new', method: 'POST', body }),
      invalidatesTags: ['Order', 'Product'],
    }),
    getCheckout: build.query({
      query: orderId => ({
        url: '/payment/process',
        method: 'POST',
        body: { orderId },
      }),
      transformResponse: response => response.checkout,
      keepUnusedDataFor: 0,
    }),
    confirmPayment: build.mutation({
      query: orderId => ({
        url: '/payment/confirm',
        method: 'POST',
        body: { orderId },
      }),
      invalidatesTags: ['Order'],
    }),
    getMyOrders: build.query({
      query: () => '/orders/me',
      transformResponse: response => response.orders,
      providesTags: ['Order'],
    }),
    getOrder: build.query({
      query: id => `/order/${id}`,
      transformResponse: response => response.order,
      providesTags: ['Order'],
    }),

    getStats: build.query({
      query: () => '/admin/stats',
      transformResponse: response => response.stats,
      providesTags: ['Product', 'Order', 'User'],
    }),
    getAdminProducts: build.query({
      query: () => '/admin/products',
      transformResponse: response => response.products,
      providesTags: ['Product'],
    }),
    createProduct: build.mutation({
      query: body => ({ url: '/admin/product/new', method: 'POST', body }),
      invalidatesTags: ['Product'],
    }),
    updateProduct: build.mutation({
      query: ({ id, body }) => ({
        url: `/admin/product/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Product'],
    }),
    deleteProduct: build.mutation({
      query: id => ({ url: `/admin/product/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Product'],
    }),
    deleteReview: build.mutation({
      query: ({ productId, reviewId }) => ({
        url: `/admin/product/${productId}/review/${reviewId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Product'],
    }),
    getAdminOrders: build.query({
      query: () => '/admin/orders',
      transformResponse: response => response.orders,
      providesTags: ['Order'],
    }),
    updateOrder: build.mutation({
      query: ({ id, status }) => ({
        url: `/admin/order/${id}`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Order'],
    }),
    deleteOrder: build.mutation({
      query: id => ({ url: `/admin/order/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Order', 'Product'],
    }),
    getUsers: build.query({
      query: () => '/admin/users',
      transformResponse: response => response.users,
      providesTags: ['User'],
    }),
    getUser: build.query({
      query: id => `/admin/user/${id}`,
      transformResponse: response => response.user,
      providesTags: ['User'],
    }),
    updateUser: build.mutation({
      query: ({ id, ...body }) => ({
        url: `/admin/user/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['User', 'Me', 'Order'],
    }),
    deleteUser: build.mutation({
      query: id => ({ url: `/admin/user/${id}`, method: 'DELETE' }),
      invalidatesTags: ['User', 'Order'],
    }),
  }),
});

/** Files stored by a local API have relative addresses. Hosted files pass through unchanged. */
export const mediaUrl = url => (url?.startsWith('/') ? API_URL + url : url);
