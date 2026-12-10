import { api } from './api.js';

export const customersService = {
  list: (params) => api.get('/customers', { params }),
  get: (id) => api.get(`/customers/${id}`),
  getActivity: (id) => api.get(`/customers/${id}/activity`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.patch(`/customers/${id}`, data),
};
