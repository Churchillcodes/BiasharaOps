import { api } from './api.js';

export const platformService = {
  getSummary: () => api.get('/platform/summary'),
  listBusinesses: (params) => api.get('/platform/businesses', { params }),
  getBusiness: (id) => api.get(`/platform/businesses/${id}`),
  createBusiness: (data) => api.post('/platform/businesses', data),
  updateBusiness: (id, data) => api.patch(`/platform/businesses/${id}`, data),
  updateStatus: (id, status) => api.patch(`/platform/businesses/${id}/status`, { status }),
  createInitialAdmin: (id, data) => api.post(`/platform/businesses/${id}/admin`, data),
  listAuditLogs: (params) => api.get('/platform/audit-logs', { params }),
};
