import axios from 'axios';
import { notifyStoreSync } from '../hooks/useStoreSync';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

function isAdminContext(config) {
  const url = String(config?.url || '');
  if (config?.headers?.['x-shoplyn-context'] === 'admin') return true;
  if (
    url.startsWith('/admin') ||
    url.startsWith('/auth/admin') ||
    url.startsWith('/orders/admin') ||
    url.startsWith('/coupons/admin')
  ) {
    return true;
  }
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
    return true;
  }
  return false;
}

api.interceptors.request.use((config) => {
  const adminMode = isAdminContext(config);
  const tokenKey = adminMode ? 'shoplyn_admin_token' : 'shoplyn_token';
  const token = localStorage.getItem(tokenKey);

  if (adminMode) {
    config.headers['x-shoplyn-context'] = 'admin';
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config._shoplynTokenKey = tokenKey;
  config._shoplynSentToken = token;
  return config;
});

api.interceptors.response.use(
  (response) => {
    const method = String(response.config?.method || 'get').toLowerCase();
    if (
      ['post', 'put', 'patch', 'delete'].includes(method) &&
      isAdminContext(response.config) &&
      !String(response.config?.url || '').includes('/auth/')
    ) {
      notifyStoreSync('admin');
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const config = error.config || {};
    const url = String(config.url || '');

    const isAuthProbe =
      url.includes('/auth/me') ||
      url.includes('/auth/admin/me') ||
      url.includes('/auth/login') ||
      url.includes('/auth/admin/login') ||
      url.includes('/auth/register');

    if (status === 401 && !isAuthProbe) {
      const tokenKey = config._shoplynTokenKey || 'shoplyn_token';
      const currentToken = localStorage.getItem(tokenKey);

      if (currentToken && currentToken === config._shoplynSentToken) {
        localStorage.removeItem(tokenKey);
        if (tokenKey === 'shoplyn_admin_token') {
          window.dispatchEvent(new CustomEvent('shoplyn:admin-session-expired'));
        } else if (
          !window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/admin') &&
          !window.location.pathname.startsWith('/session-expired')
        ) {
          window.dispatchEvent(new CustomEvent('shoplyn:session-expired'));
        }
      }
    }
    return Promise.reject(error);
  }
);

/** Upload an image file to Cloudinary via /api/support/upload and return its hosted URL. */
export async function uploadImageToServer(file) {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post('/support/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.url;
}

export default api;
