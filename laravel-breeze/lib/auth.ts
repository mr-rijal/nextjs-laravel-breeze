import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user?: User;
  message?: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LoginData {
  email: string;
  password: string;
  remember?: boolean;
}

export const authService = {
  // Get CSRF cookie
  async csrf() {
    await api.get('/sanctum/csrf-cookie');
  },

  // Register new user
  async register(data: RegisterData): Promise<AuthResponse> {
    await this.csrf();
    const response = await api.post('/register', data);
    return response.data;
  },

  // Login user
  async login(data: LoginData): Promise<AuthResponse> {
    await this.csrf();
    const response = await api.post('/login', data);
    return response.data;
  },

  // Logout user
  async logout(): Promise<void> {
    await api.post('/logout');
  },

  // Get authenticated user
  async getUser(): Promise<User> {
    const response = await api.get('/api/user');
    return response.data;
  },

  // Forgot password
  async forgotPassword(email: string): Promise<{ message: string }> {
    await this.csrf();
    const response = await api.post('/forgot-password', { email });
    return response.data;
  },

  // Reset password
  async resetPassword(data: {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
  }): Promise<{ message: string }> {
    await this.csrf();
    const response = await api.post('/reset-password', data);
    return response.data;
  },
};