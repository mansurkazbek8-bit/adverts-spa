import client from './client';

export const getAdverts = (params) => client.get('/adverts', { params });
export const getAdvert = (id) => client.get(`/adverts/${id}`);
export const createAdvert = (data) => client.post('/adverts', data);
export const updateAdvert = (id, data) => client.patch(`/adverts/${id}`, data);
export const updateAdvertStatus = (id, status) =>
  client.post(`/adverts/${id}/update-status`, { status });
export const deleteAdvert = (id) => client.delete(`/adverts/${id}`);
export const getUserAdverts = (params) => client.get('/user/adverts', { params });

export const getCategories = () => client.get('/categories');

export const getPaidServices = (id) => client.get(`/adverts/${id}/paid-services`);
export const addPaidService = (id, name) =>
  client.post(`/adverts/${id}/paid-services`, { name });
