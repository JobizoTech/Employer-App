import { configureStore } from '@reduxjs/toolkit';
import { authApi } from './apiSlices/authApi';
import { jobApi } from './apiSlices/jobApi';

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [jobApi.reducerPath]: jobApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(authApi.middleware, jobApi.middleware),
});
