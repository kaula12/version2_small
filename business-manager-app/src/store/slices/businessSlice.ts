import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface BusinessState {
  currentBusiness: any | null;
  businesses: any[];
  isLoading: boolean;
  error: string | null;
}

const initialState: BusinessState = {
  currentBusiness: null,
  businesses: [],
  isLoading: false,
  error: null,
};

const businessSlice = createSlice({
  name: 'business',
  initialState,
  reducers: {
    setCurrentBusiness: (state, action: PayloadAction<any>) => {
      state.currentBusiness = action.payload;
    },
    setBusinesses: (state, action: PayloadAction<any[]>) => {
      state.businesses = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

// Async thunks would go here
export const fetchBusinessProfile = (userId: string) => async (dispatch: any) => {
  // Placeholder for actual implementation
  console.log('Fetching business profile for:', userId);
};

export const { setCurrentBusiness, setBusinesses, setLoading, setError } = businessSlice.actions;
export default businessSlice.reducer;

