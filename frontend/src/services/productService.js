import apiClient from './apiClient';

export const fetchProducts = async (query = '') => {
  const response = await apiClient.get(`/products${query}`);
  return response.data;
};

export const fetchProductById = async (id) => {
  const response = await apiClient.get(`/products/${id}`);
  return response.data;
};

export const createProduct = async (payload) => {
  const response = await apiClient.post('/products', payload);
  return response.data;
};

export const updateProduct = async (id, payload) => {
  const response = await apiClient.put(`/products/${id}`, payload);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await apiClient.delete(`/products/${id}`);
  return response.data;
};
