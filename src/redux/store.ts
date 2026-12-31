import { configureStore } from '@reduxjs/toolkit';
import { authApi } from './apiSlices/authApi';
import { jobApi } from './apiSlices/jobApi';
import { profileApi } from './apiSlices/profileApi';
import { shiftLogApi } from './apiSlices/shiftLogApi';

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [jobApi.reducerPath]: jobApi.reducer,
    [profileApi.reducerPath]: profileApi.reducer,
    [shiftLogApi.reducerPath]: shiftLogApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      jobApi.middleware,
      profileApi.middleware,
      shiftLogApi.middleware,
    ),
});
