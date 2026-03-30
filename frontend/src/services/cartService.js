import apiClient from './apiClient';

export const getMyCart = async () => {
  const response = await apiClient.get('/cart');
  return response.data;
};

export const addItemToCart = async (payload) => {
  const response = await apiClient.post('/cart/items', payload);
  return response.data;
};

export const updateCartItem = async (productId, payload) => {
  const response = await apiClient.put(`/cart/items/${productId}`, payload);
  return response.data;
};

export const removeCartItem = async (productId) => {
  const response = await apiClient.delete(`/cart/items/${productId}`);
  return response.data;
};

export const clearCart = async () => {
  const response = await apiClient.delete('/cart');
  return response.data;
};
