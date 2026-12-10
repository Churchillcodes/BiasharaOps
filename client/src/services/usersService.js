import { api } from './api.js';

export const usersService = {
  list: (params) => api.get('/users', { params }),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.patch(`/users/${id}`, data),
  updateStatus: (id, isActive) => api.patch(`/users/${id}/status`, { isActive }),
};
