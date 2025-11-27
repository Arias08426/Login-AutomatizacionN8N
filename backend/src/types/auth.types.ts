// Types para autenticación
export interface User {
  id: string;
  username: string;
  password: string;
  telegramChatId: string;
  email?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface VerifyTwoFactorRequest {
  userId: string;
  code: string;
}

export interface TwoFactorCode {
  code: string;
  userId: string;
  expiresAt: number;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  userId?: string;
  token?: string;
}

export interface JWTPayload {
  userId: string;
  username: string;
}
