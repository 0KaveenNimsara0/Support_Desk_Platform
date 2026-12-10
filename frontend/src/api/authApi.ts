import { apiClient } from './client';
import type { LoginCredentials, RegisterCredentials, User, ProfileUpdatePayload } from '../types';

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<User> => {
    return apiClient<User>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  register: async (data: RegisterCredentials): Promise<User> => {
    return apiClient<User>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  logout: async (): Promise<{ message: string }> => {
    return apiClient<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    });
  },

  getMe: async (): Promise<User> => {
    return apiClient<User>('/api/auth/me', {
      method: 'GET',
    });
  },

  updateProfile: async (data: ProfileUpdatePayload): Promise<User> => {
    return apiClient<User>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  sendEmailVerification: async (): Promise<{ message: string }> => {
    return apiClient<{ message: string }>('/api/auth/email-verification/send', {
      method: 'POST',
    });
  },

  verifyEmail: async (code: string): Promise<User> => {
    return apiClient<User>('/api/auth/email-verification/verify', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  requestEmailChange: async (
    email: string,
    current_password: string,
  ): Promise<{ message: string }> => {
    return apiClient<{ message: string }>('/api/auth/email-change', {
      method: 'POST',
      body: JSON.stringify({ email, current_password }),
    });
  },
};
