import apiClient from './apiClient';

export const fetchAdminDashboardExpiryAlerts = async (days = 7) => {
  const response = await apiClient.get(`/admin/dashboard/expiry-alerts?days=${days}`);
  return response.data;
};

export const fetchAdminUsers = async () => {
  const response = await apiClient.get('/admin/users');
  return response.data;
};

export const updateAdminUser = async (id, payload) => {
  const response = await apiClient.patch(`/admin/users/${id}`, payload);
  return response.data;
};

export const deleteAdminUser = async (id) => {
  const response = await apiClient.delete(`/admin/users/${id}`);
  return response.data;
};

export const fetchAdminProducts = async (query = '') => {
  const response = await apiClient.get(`/admin/products${query}`);
  return response.data;
};

export const deleteAdminProduct = async (id) => {
  const response = await apiClient.delete(`/admin/products/${id}`);
  return response.data;
};

export const fetchAdminOrders = async () => {
  const response = await apiClient.get('/admin/orders');
  return response.data;
};
