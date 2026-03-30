import apiClient from './apiClient';

export const uploadTryOnImage = async (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('userImage', file);

  const response = await apiClient.post('/tryon/upload-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress,
  });

  return response.data;
};

export const generateTryOnPreview = async (payload) => {
  const response = await apiClient.post('/tryon/preview', payload);
  return response.data;
};

export const saveTryOnResult = async (payload) => {
  const response = await apiClient.post('/tryon/save', payload);
  return response.data;
};

export const fetchMyTryOnResults = async () => {
  const response = await apiClient.get('/tryon/my');
  return response.data;
};
