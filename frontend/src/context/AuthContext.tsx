import { AuthContext } from './authContextValue';
import React, { useCallback, useEffect, useState } from 'react';
import { authApi } from '../api';
import type { LoginCredentials, RegisterCredentials, User, UserRole, ProfileUpdatePayload } from '../types';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const currentUser = await authApi.getMe();
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // This effect synchronizes remote data and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials: LoginCredentials): Promise<User> => {
    setIsLoading(true);
    try {
      const loggedInUser = await authApi.login(credentials);
      setUser(loggedInUser);
      return loggedInUser;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterCredentials): Promise<User> => {
    setIsLoading(true);
    try {
      await authApi.register(data);
      // Auto login right after register so user gets cookie
      const loggedInUser = await authApi.login({
        email: data.email,
        password: data.password,
      });
      setUser(loggedInUser);
      return loggedInUser;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (data: ProfileUpdatePayload): Promise<User> => {
    const updatedUser = await authApi.updateProfile(data);
    setUser(updatedUser);
    return updatedUser;
  };

  const sendEmailVerification = async (): Promise<{ message: string }> => {
    const result = await authApi.sendEmailVerification();
    await refreshUser();
    return result;
  };

  const verifyEmail = async (code: string): Promise<User> => {
    const verifiedUser = await authApi.verifyEmail(code);
    setUser(verifiedUser);
    return verifiedUser;
  };

  const requestEmailChange = async (
    email: string,
    currentPassword: string,
  ): Promise<{ message: string }> => {
    const result = await authApi.requestEmailChange(email, currentPassword);
    await refreshUser();
    return result;
  };

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      setUser(null);
    }
  };

  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    const allowed = Array.isArray(roles) ? roles : [roles];
    return allowed.includes(user.role_name);
  };

  const isCustomer = user?.role_name === 'Customer';
  const isSupport = user?.role_name === 'Support';
  const isAdmin = user?.role_name === 'Admin';
  const isStaff = isSupport || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        updateProfile,
        sendEmailVerification,
        verifyEmail,
        requestEmailChange,
        logout,
        refreshUser,
        hasRole,
        isCustomer,
        isSupport,
        isAdmin,
        isStaff,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
