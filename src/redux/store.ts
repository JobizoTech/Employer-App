import { configureStore } from '@reduxjs/toolkit';
import { authApi } from './apiSlices/authApi';
import { jobApi } from './apiSlices/jobApi';
import { shiftLogApi } from './apiSlices/shiftLogApi';

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [jobApi.reducerPath]: jobApi.reducer,
    [shiftLogApi.reducerPath]: shiftLogApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      jobApi.middleware,
      shiftLogApi.middleware,
    ),
});
