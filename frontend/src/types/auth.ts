export type UserRole = 'Customer' | 'Support' | 'Admin';

export interface User {
  user_id: number;
  name: string;
  email: string;
  role_name: UserRole;
  is_active: boolean;
  avatar_url?: string | null;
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

export interface ProfileUpdatePayload {
  name?: string;
  avatar_url?: string | null;
  current_password?: string;
  new_password?: string;
}
