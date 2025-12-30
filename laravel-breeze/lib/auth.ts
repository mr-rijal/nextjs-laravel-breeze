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
  two_factor_enabled?: boolean;
  two_factor_confirmed?: boolean;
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

export interface TwoFactorChallengeData {
  code?: string;
  recovery_code?: string;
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

  // Two Factor Authentication Challenge (during login)
  async twoFactorChallenge(data: TwoFactorChallengeData): Promise<AuthResponse> {
    await this.csrf();
    const response = await api.post('/two-factor-challenge', data);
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

  // Send email verification
  async sendEmailVerification(): Promise<{ message: string }> {
    await this.csrf();
    const response = await api.post('/email/verification-notification');
    return response.data;
  },

  // Verify email
  async verifyEmail(id: string, hash: string, expires: string, signature: string): Promise<{ message: string }> {
    const response = await api.get('/email/verify', {
      params: { id, hash, expires, signature },
    });
    return response.data;
  },

  // Socialite: Get redirect URL for OAuth provider
  getSocialiteRedirectUrl(provider: string): string {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
    return `${backendUrl}/auth/${provider}`;
  },

  // Socialite: Get callback URL (where Laravel redirects after OAuth)
  getSocialiteCallbackUrl(provider: string): string {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/auth/${provider}/callback`;
    }
    return `/auth/${provider}/callback`;
  },

  // Two Factor Authentication: Enable 2FA
  async enableTwoFactor(): Promise<{ qr_code_svg: string; recovery_codes: string[] }> {
    await this.csrf();
    const response = await api.post('/user/two-factor-authentication');
    return response.data;
  },

  // Two Factor Authentication: Confirm 2FA setup
  async confirmTwoFactor(code: string): Promise<{ recovery_codes: string[] }> {
    await this.csrf();
    const response = await api.post('/user/confirmed-two-factor-authentication', { code });
    return response.data;
  },

  // Two Factor Authentication: Disable 2FA
  async disableTwoFactor(): Promise<void> {
    await this.csrf();
    await api.delete('/user/two-factor-authentication');
  },

  // Two Factor Authentication: Get QR Code
  async getTwoFactorQrCode(): Promise<{ svg: string }> {
    const response = await api.get('/user/two-factor-qr-code');
    return response.data;
  },

  // Two Factor Authentication: Get Recovery Codes
  async getTwoFactorRecoveryCodes(): Promise<{ recovery_codes: string[] }> {
    const response = await api.get('/user/two-factor-recovery-codes');
    return response.data;
  },

  // Update profile
  async updateProfile(data: { name: string; email: string }): Promise<User> {
    await this.csrf();
    const response = await api.put('/user/profile-information', data);
    return response.data;
  },

  // Change password
  async updatePassword(data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }): Promise<{ message: string }> {
    await this.csrf();
    const response = await api.put('/user/password', data);
    return response.data;
  },

  // Delete account
  async deleteAccount(password: string): Promise<void> {
    await this.csrf();
    await api.delete('/user', {
      data: { password },
    });
  },
};