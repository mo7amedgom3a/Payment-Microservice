import axios from 'axios';
import type { Plan, CheckoutSession } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Response interceptor to unwrap the data
api.interceptors.response.use(
  (response) => response.data.data,
  (error) => Promise.reject(error)
);

export const plansApi = {
  getAll: async (): Promise<Plan[]> => {
    return api.get('/plans');
  },
  
  getById: async (id: string): Promise<Plan> => {
    return api.get(`/plans/${id}`);
  },
};

interface CreateCheckoutSessionParams {
  userId: string;
  planId: string;
  provider: 'stripe';
}

export const paymentApi = {
  createCheckoutSession: async (params: CreateCheckoutSessionParams): Promise<CheckoutSession> => {
    return api.post('/payment/create-checkout-session', params);
  },
  
  getSessionDetails: async (sessionId: string): Promise<CheckoutSession> => {
    return api.get(`/payment/session/${sessionId}`);
  },
};

export default api;

