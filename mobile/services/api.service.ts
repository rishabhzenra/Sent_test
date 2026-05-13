import axios, { AxiosInstance } from 'axios';
import env from '../constants/env';

const createApiClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({ baseURL, timeout: 10000 });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const message = error.response?.data?.message || error.message || 'Network error';
      console.error(`[API Error] ${error.config?.url}: ${message}`);
      return Promise.reject(new Error(message));
    }
  );

  return client;
};

export const nodeApi = createApiClient(env.NODE_API_URL);
export const laravelApi = createApiClient(env.LARAVEL_API_URL);
export const codeigniterApi = createApiClient(env.CODEIGNITER_API_URL);
