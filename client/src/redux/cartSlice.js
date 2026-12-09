import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

const GUEST_CART_KEY = 'shoplyn_guest_cart';

function readGuestCart() {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

function buildGuestSummary(items, couponCode = '') {
  const itemsTotal = items.reduce(
    (sum, i) => sum + Number(i.product?.price || 0) * i.quantity,
    0
  );
  const originalTotal = items.reduce(
    (sum, i) =>
      sum + Number(i.product?.originalPrice || i.product?.price || 0) * i.quantity,
    0
  );
  const deliveryCharge = itemsTotal === 0 || itemsTotal >= 999 ? 0 : 79;
  const discountAmount = 0;
  return {
    itemsTotal,
    originalTotal,
    productSavings: Math.max(0, originalTotal - itemsTotal),
    discountAmount,
    deliveryCharge,
    taxAmount: Math.round(itemsTotal * 0.05),
    totalAmount: itemsTotal + deliveryCharge,
    freeDeliveryThreshold: 999,
    appliedCoupon: couponCode ? { code: couponCode } : null,
  };
}

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { getState, rejectWithValue }) => {
    const { user } = getState().auth;
    if (!user) {
      const items = readGuestCart();
      return {
        items,
        savedForLater: [],
        couponCode: '',
        summary: buildGuestSummary(items),
      };
    }
    try {
      const { data } = await api.get('/cart');
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load cart');
    }
  }
);

export const syncGuestCart = createAsyncThunk(
  'cart/syncGuestCart',
  async (_, { rejectWithValue }) => {
    const guestItems = readGuestCart();
    try {
      if (guestItems.length > 0) {
        const payload = guestItems.map((i) => ({
          productId: i.product._id,
          quantity: i.quantity,
          selectedColor: i.selectedColor,
          selectedSize: i.selectedSize,
        }));
        const { data } = await api.post('/cart/sync', { items: payload });
        writeGuestCart([]);
        return data.cart;
      }
      const { data } = await api.get('/cart');
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to sync cart');
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ product, quantity = 1, selectedColor = '', selectedSize = '' }, { getState, rejectWithValue }) => {
    const { user } = getState().auth;
    if (!user) {
      const items = readGuestCart();
      const colorVal = selectedColor || product.colors?.[0]?.name || '';
      const sizeVal = selectedSize || product.sizes?.[0] || '';
      const idx = items.findIndex(
        (i) =>
          i.product._id === product._id &&
          i.selectedColor === colorVal &&
          i.selectedSize === sizeVal
      );
      if (idx > -1) {
        items[idx].quantity = Math.min(product.stock || 20, items[idx].quantity + quantity);
      } else {
        items.push({
          _id: `guest-${product._id}-${Date.now()}`,
          product,
          quantity,
          selectedColor: colorVal,
          selectedSize: sizeVal,
        });
      }
      writeGuestCart(items);
      return {
        items,
        savedForLater: [],
        couponCode: '',
        summary: buildGuestSummary(items),
      };
    }

    try {
      const { data } = await api.post('/cart/items', {
        productId: product._id,
        quantity,
        selectedColor,
        selectedSize,
      });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not add to cart');
    }
  }
);

export const updateCartQty = createAsyncThunk(
  'cart/updateCartQty',
  async ({ itemId, quantity }, { getState, rejectWithValue }) => {
    const { user } = getState().auth;
    if (!user) {
      let items = readGuestCart();
      if (quantity <= 0) {
        items = items.filter((i) => i._id !== itemId);
      } else {
        items = items.map((i) => (i._id === itemId ? { ...i, quantity } : i));
      }
      writeGuestCart(items);
      return {
        items,
        savedForLater: [],
        couponCode: '',
        summary: buildGuestSummary(items),
      };
    }

    try {
      const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update quantity');
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (itemId, { getState, rejectWithValue }) => {
    const { user } = getState().auth;
    if (!user) {
      const items = readGuestCart().filter((i) => i._id !== itemId);
      writeGuestCart(items);
      return {
        items,
        savedForLater: [],
        couponCode: '',
        summary: buildGuestSummary(items),
      };
    }

    try {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to remove item');
    }
  }
);

export const saveItemForLater = createAsyncThunk(
  'cart/saveItemForLater',
  async (itemId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/cart/items/${itemId}/save-for-later`);
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Sign in to save items for later');
    }
  }
);

export const moveSavedItemToCart = createAsyncThunk(
  'cart/moveSavedItemToCart',
  async (itemId, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/cart/saved/${itemId}/move-to-cart`);
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to move item to cart');
    }
  }
);

export const applyCouponCode = createAsyncThunk(
  'cart/applyCouponCode',
  async (code, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/cart/coupon', { code });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Invalid coupon code');
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    savedForLater: [],
    couponCode: '',
    summary: {
      itemsTotal: 0,
      originalTotal: 0,
      productSavings: 0,
      discountAmount: 0,
      deliveryCharge: 0,
      taxAmount: 0,
      totalAmount: 0,
      freeDeliveryThreshold: 999,
      appliedCoupon: null,
    },
    loading: false,
    drawerOpen: false,
  },
  reducers: {
    setCartDrawerOpen(state, action) {
      state.drawerOpen = action.payload;
    },
    clearCartState(state) {
      state.items = [];
      state.savedForLater = [];
      state.couponCode = '';
      state.summary = buildGuestSummary([]);
      writeGuestCart([]);
    },
  },
  extraReducers: (builder) => {
    const applyCart = (state, action) => {
      state.items = action.payload.items || [];
      state.savedForLater = action.payload.savedForLater || [];
      state.couponCode = action.payload.couponCode || '';
      state.summary = action.payload.summary || buildGuestSummary([]);
      state.loading = false;
    };

    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, applyCart)
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
      })
      .addCase(syncGuestCart.fulfilled, applyCart)
      .addCase(addToCart.fulfilled, applyCart)
      .addCase(updateCartQty.fulfilled, applyCart)
      .addCase(removeFromCart.fulfilled, applyCart)
      .addCase(saveItemForLater.fulfilled, applyCart)
      .addCase(moveSavedItemToCart.fulfilled, applyCart)
      .addCase(applyCouponCode.fulfilled, applyCart);
  },
});

export const { setCartDrawerOpen, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
