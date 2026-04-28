import axios from 'axios';
import i18n from '../i18n';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const orderApi = axios.create({ baseURL: `${API_URL}/api` });

orderApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers['Accept-Language'] = i18n.language || 'en';
  return config;
});

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  status: string;
  total: number;
  items: OrderItem[];
  createdAt: string;
}

export const createOrder = (items: OrderItem[]) => orderApi.post('/orders', { items });

export const getMyOrders = () => orderApi.get<Order[]>('/orders/my');

export const payOrder = (id: string) => orderApi.post(`/orders/${id}/pay`);

export const getAllOrders = () => orderApi.get<Order[]>('/orders');

export const updateOrderStatus = (id: string, status: string) =>
  orderApi.put(`/orders/${id}/status`, { status });

