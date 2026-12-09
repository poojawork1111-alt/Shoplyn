import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchStoreMetadata = createAsyncThunk(
  'catalog/fetchStoreMetadata',
  async (_, { rejectWithValue }) => {
    try {
      const [catRes, brandRes] = await Promise.all([
        api.get('/categories'),
        api.get('/brands'),
      ]);
      return {
        categories: catRes.data.categories || [],
        brands: brandRes.data.brands || [],
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load store data');
    }
  }
);

const catalogSlice = createSlice({
  name: 'catalog',
  initialState: {
    categories: [],
    brands: [],
    selectedLocation: (() => {
      try {
        return JSON.parse(
          localStorage.getItem('shoplyn_location') ||
            '{"city":"Pune","pin":"411001"}'
        );
      } catch {
        return { city: 'Pune', pin: '411001' };
      }
    })(),
    loaded: false,
  },
  reducers: {
    setSelectedLocation(state, action) {
      state.selectedLocation = action.payload;
      try {
        localStorage.setItem('shoplyn_location', JSON.stringify(action.payload));
      } catch {
        // ignore
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchStoreMetadata.fulfilled, (state, action) => {
      state.categories = action.payload.categories;
      state.brands = action.payload.brands;
      state.loaded = true;
    });
  },
});

export const { setSelectedLocation } = catalogSlice.actions;
export default catalogSlice.reducer;
