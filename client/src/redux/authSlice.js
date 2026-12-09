import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    if (!localStorage.getItem('shoplyn_token')) {
      return rejectWithValue('No customer session');
    }
    try {
      const { data } = await api.get('/auth/me');
      return data.user;
    } catch (err) {
      localStorage.removeItem('shoplyn_token');
      return rejectWithValue(err.response?.data?.message || 'Not authenticated');
    }
  }
);

export const fetchCurrentAdmin = createAsyncThunk(
  'auth/fetchCurrentAdmin',
  async (_, { rejectWithValue }) => {
    if (!localStorage.getItem('shoplyn_admin_token')) {
      return rejectWithValue('No admin session');
    }
    try {
      const { data } = await api.get('/auth/admin/me');
      return data.user;
    } catch (err) {
      localStorage.removeItem('shoplyn_admin_token');
      return rejectWithValue(err.response?.data?.message || 'Not authenticated');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', payload);
      if (data.token) localStorage.setItem('shoplyn_token', data.token);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', payload);
      if (data.token) localStorage.setItem('shoplyn_token', data.token);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
  }
);

export const googleLoginUser = createAsyncThunk(
  'auth/googleLoginUser',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/google', payload);
      if (data.token) localStorage.setItem('shoplyn_token', data.token);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Google login failed');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    await api.post('/auth/logout');
  } finally {
    localStorage.removeItem('shoplyn_token');
  }
});

export const logoutAdmin = createAsyncThunk('auth/logoutAdmin', async () => {
  try {
    await api.post('/auth/admin/logout');
  } finally {
    localStorage.removeItem('shoplyn_admin_token');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    adminUser: null,
    loading: false,
    initialized: false,
    adminInitialized: false,
    error: null,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.initialized = true;
    },
    setAdminUser(state, action) {
      state.adminUser = action.payload;
      state.adminInitialized = true;
    },
    clearAuthError(state) {
      state.error = null;
    },
    forceLogout(state) {
      state.user = null;
      localStorage.removeItem('shoplyn_token');
    },
    forceAdminLogout(state) {
      state.adminUser = null;
      localStorage.removeItem('shoplyn_admin_token');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        state.initialized = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.loading = false;
        state.initialized = true;
      })
      .addCase(fetchCurrentAdmin.fulfilled, (state, action) => {
        state.adminUser = action.payload;
        state.adminInitialized = true;
      })
      .addCase(fetchCurrentAdmin.rejected, (state) => {
        state.adminUser = null;
        state.adminInitialized = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.loading = false;
        state.initialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.loading = false;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(googleLoginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.loading = false;
        state.initialized = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(logoutAdmin.fulfilled, (state) => {
        state.adminUser = null;
      });
  },
});

export const {
  setUser,
  setAdminUser,
  clearAuthError,
  forceLogout,
  forceAdminLogout,
} = authSlice.actions;
export default authSlice.reducer;
