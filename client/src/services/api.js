import axios from 'axios';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export const api = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.response.use(
  (response) => {
    const payload = response.data;
    if (payload && typeof payload === 'object' && 'data' in payload) {
      return payload.meta ? { items: payload.data, meta: payload.meta } : payload.data;
    }
    return payload;
  },
  (error) => {
    const status = error.response?.status || 0;
    const serverError = error.response?.data?.error;
    const code = serverError?.code || 'NETWORK_ERROR';
    const message =
      serverError?.message || error.message || 'Unable to connect to the server';

    const requestUrl = error.config?.url || '';
    const isAuthProbe = requestUrl.includes('/auth/me') || requestUrl.includes('/auth/login');
    if ((status === 401 || code === 'WORKSPACE_SUSPENDED') && !isAuthProbe && unauthorizedHandler) {
      unauthorizedHandler();
    }

    return Promise.reject({ status, code, message });
  }
);
