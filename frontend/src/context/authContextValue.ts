import { createContext } from 'react';
import type { LoginCredentials, RegisterCredentials, User, UserRole, ProfileUpdatePayload } from '../types';

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  register: (data: RegisterCredentials) => Promise<User>;
  updateProfile: (data: ProfileUpdatePayload) => Promise<User>;
  sendEmailVerification: () => Promise<{ message: string }>;
  verifyEmail: (code: string) => Promise<User>;
  requestEmailChange: (email: string, currentPassword: string) => Promise<{ message: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
  isCustomer: boolean;
  isSupport: boolean;
  isAdmin: boolean;
  isStaff: boolean; // Support or Admin
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

