import axios from 'axios';
import i18n from '../i18n';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const productApi = axios.create({ baseURL: `${API_URL}/api` });

productApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers['Accept-Language'] = i18n.language || 'en';
  return config;
});

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  imageUrl?: string;
  categoryId?: string;
  category?: { id: string; name: string };
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface ProductsPage {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const getProducts = (search?: string, categoryId?: string, page = 1, limit = 12) =>
  productApi.get<ProductsPage>('/products', { params: { search, categoryId, page, limit } });

export const getProduct = (id: string) => productApi.get<Product>(`/products/${id}`);

export const createProduct = (data: Partial<Product>) => productApi.post('/products', data);

export const updateProduct = (id: string, data: Partial<Product>) =>
  productApi.put(`/products/${id}`, data);

export const deleteProduct = (id: string) => productApi.delete(`/products/${id}`);

export const getCategories = () => productApi.get('/categories');

export const createCategory = (name: string) => productApi.post('/categories', { name });

