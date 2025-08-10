import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from '@reduxjs/toolkit';

// Slices
import authSlice from './slices/authSlice';
import businessSlice from './slices/businessSlice';
import productsSlice from './slices/productsSlice';
import salesSlice from './slices/salesSlice';
import customersSlice from './slices/customersSlice';
import expensesSlice from './slices/expensesSlice';
import syncSlice from './slices/syncSlice';
import settingsSlice from './slices/settingsSlice';

// Persist config
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth', 'business', 'products', 'customers', 'settings'], // Only persist these slices
  blacklist: ['sync'], // Don't persist sync state
};

// Root reducer
const rootReducer = combineReducers({
  auth: authSlice,
  business: businessSlice,
  products: productsSlice,
  sales: salesSlice,
  customers: customersSlice,
  expenses: expensesSlice,
  sync: syncSlice,
  settings: settingsSlice,
});

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// Persistor
export const persistor = persistStore(store);

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

