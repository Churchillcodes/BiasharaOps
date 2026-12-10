import { api } from './api.js';

export const salesService = {
  list: (params) => api.get('/sales', { params }),
  get: (id) => api.get(`/sales/${id}`),
  create: (data) => api.post('/sales', data),
  update: (id, data) => api.patch(`/sales/${id}`, data),
  complete: (id) => api.post(`/sales/${id}/complete`),
  cancel: (id) => api.post(`/sales/${id}/cancel`),
};
