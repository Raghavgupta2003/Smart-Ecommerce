import apiClient from './apiClient';

export const placeOrder = async (payload) => {
  const response = await apiClient.post('/orders', payload);
  return response.data;
};

export const getMyOrders = async () => {
  const response = await apiClient.get('/orders/my');
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await apiClient.get(`/orders/${id}`);
  return response.data;
};

export const updateOrderStatusAdmin = async (id, status) => {
  const response = await apiClient.patch(`/admin/orders/${id}/status`, { status });
  return response.data;
};
