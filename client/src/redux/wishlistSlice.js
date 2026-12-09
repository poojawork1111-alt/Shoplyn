import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

const GUEST_WISHLIST_KEY = 'shoplyn_guest_wishlist';

function readGuestWishlist() {
  try {
    return JSON.parse(localStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeGuestWishlist(products) {
  try {
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(products));
  } catch {
    // ignore
  }
}

export const fetchWishlist = createAsyncThunk(
  'wishlist/fetchWishlist',
  async (_, { getState, rejectWithValue }) => {
    const { user } = getState().auth;
    if (!user) return readGuestWishlist();
    try {
      const { data } = await api.get('/wishlist');
      return data.products;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load wishlist');
    }
  }
);

export const toggleWishlistItem = createAsyncThunk(
  'wishlist/toggleWishlistItem',
  async (product, { getState, rejectWithValue }) => {
    const { user } = getState().auth;
    if (!user) {
      const current = readGuestWishlist();
      const exists = current.some((p) => p._id === product._id);
      const next = exists
        ? current.filter((p) => p._id !== product._id)
        : [product, ...current];
      writeGuestWishlist(next);
      return { products: next, added: !exists };
    }

    try {
      const { data } = await api.post('/wishlist/toggle', { productId: product._id });
      return { products: data.products, added: data.added };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not update wishlist');
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    products: [],
    loading: false,
  },
  reducers: {
    clearWishlistState(state) {
      state.products = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.products = action.payload || [];
        state.loading = false;
      })
      .addCase(fetchWishlist.rejected, (state) => {
        state.loading = false;
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        state.products = action.payload.products || [];
      });
  },
});

export const { clearWishlistState } = wishlistSlice.actions;
export default wishlistSlice.reducer;
