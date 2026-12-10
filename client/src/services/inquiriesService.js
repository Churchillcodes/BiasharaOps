import { api } from './api.js';

export const inquiriesService = {
  list: (params) => api.get('/inquiries', { params }),
  get: (id) => api.get(`/inquiries/${id}`),
  create: (data) => api.post('/inquiries', data),
  update: (id, data) => api.patch(`/inquiries/${id}`, data),
  convert: (id) => api.post(`/inquiries/${id}/convert`),
};
