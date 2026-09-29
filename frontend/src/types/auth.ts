export type UserRole = 'Customer' | 'Support' | 'Admin';

export interface User {
  user_id: number;
  name: string;
  email: string;
  role_name: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse extends User {}
