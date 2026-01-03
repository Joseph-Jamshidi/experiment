import { configureStore } from '@reduxjs/toolkit';
import loading from './slices/loadingSlice.ts';

export const store = configureStore({
    reducer: {
        loading: loading,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
