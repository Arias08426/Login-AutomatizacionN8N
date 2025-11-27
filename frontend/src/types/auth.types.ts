// Types para autenticación en frontend
export interface LoginFormData {
  username: string;
  password: string;
}

export interface TwoFactorFormData {
  code: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  userId?: string;
}

export interface VerifyResponse {
  success: boolean;
  message: string;
  token?: string;
  userId?: string;
  username?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  userId: string | null;
  username: string | null;
}
