import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { webAppApi } from './web-app';

export const store = configureStore({
    reducer: {
        [webAppApi.reducerPath]: webAppApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }).concat(webAppApi.middleware),
});

setupListeners(store.dispatch);
