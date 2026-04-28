import axios from 'axios';
import i18n from '../i18n';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const authApi = axios.create({ baseURL: `${API_URL}/api` });

authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers['Accept-Language'] = i18n.language || 'en';
  return config;
});

export interface RegisterData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const authRegister = (data: RegisterData) => authApi.post('/auth/register', data);
export const authLogin = (data: LoginData) => authApi.post('/auth/login', data);
export const authMe = () => authApi.get('/auth/me');

