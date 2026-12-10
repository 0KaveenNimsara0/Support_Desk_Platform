export type UserRole = 'Customer' | 'Support' | 'Admin';

export interface User {
  user_id: string;
  name: string;
  email: string;
  email_verified: boolean;
  pending_email?: string | null;
  email_verification_sent_at?: string | null;
  role_name: UserRole;
  is_active: boolean;
  avatar_url?: string | null;
  created_at: string;
}

export interface SupportAgentOption {
  user_id: string;
  name: string;
  email: string;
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

export type AuthResponse = User;

export interface ProfileUpdatePayload {
  name?: string;
  avatar_url?: string | null;
  current_password?: string;
  new_password?: string;
}
