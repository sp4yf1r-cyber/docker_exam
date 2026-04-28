import axios from 'axios';
import i18n from '../i18n';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const userApi = axios.create({ baseURL: `${API_URL}/api` });

userApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers['Accept-Language'] = i18n.language || 'en';
  return config;
});

export interface UserProfile {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
}

export const getProfile = () => userApi.get<UserProfile>('/users/profile');

export const updateProfile = (data: UpdateProfileData) =>
  userApi.put<UserProfile>('/users/profile', data);
