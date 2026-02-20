/**
 * User object from the backend
 */
export interface User {
  id: string;
  email: string;
  name: string;
  language_preference: string;
  created_at: string;
}

/**
 * Auth response from login/register/refresh endpoints
 */
export interface AuthResponse {
  user: User;
  message: string;
  access_token: string | null;
  refresh_token: string | null;
}

/**
 * Login request payload
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Register request payload
 */
export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

/**
 * Auth error response from backend
 */
export interface AuthError {
  detail: {
    code: string;
    message: string;
  } | string;
}

/**
 * Session state for the auth context
 */
export interface Session {
  user: User;
  isAuthenticated: true;
}

/**
 * Auth context state
 */
export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}
