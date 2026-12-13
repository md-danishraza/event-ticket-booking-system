export type Role = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  email?: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
}

export interface RegisterResponse {
  id: string;
  email: string;
  role: Role;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function decodeJwtUser(token: string, email?: string): AuthUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    const payload = JSON.parse(json) as { sub?: string; role?: Role; exp?: number };
    if (!payload.sub || (payload.role !== 'USER' && payload.role !== 'ADMIN')) {
      return null;
    }
    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      return null;
    }
    return {
      id: payload.sub,
      role: payload.role,
      email,
    };
  } catch {
    return null;
  }
}
