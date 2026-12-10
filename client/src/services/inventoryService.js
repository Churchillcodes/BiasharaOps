import { api } from './api.js';

export const inventoryService = {
  listMovements: (params) => api.get('/inventory/movements', { params }),
  recordMovement: (data) => api.post('/inventory/movements', data),
  listLowStock: (params) => api.get('/inventory/low-stock', { params }),
};
