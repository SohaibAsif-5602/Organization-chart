import axios from 'axios';
import API_BASE_URL from './api.js';

export const getAdminToken = () => localStorage.getItem('adminToken');

const adminClient = axios.create({
  baseURL: API_BASE_URL,
});

adminClient.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) {
    config.headers['x-admin-token'] = token;
  }
  return config;
});

export const adminApi = adminClient;
