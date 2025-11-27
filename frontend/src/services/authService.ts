import axios, { AxiosError } from 'axios';
import { LoginFormData, TwoFactorFormData, LoginResponse, VerifyResponse } from '../types/auth.types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

class AuthService {
  private axiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
  }

  async login(credentials: LoginFormData): Promise<LoginResponse> {
    try {
      const response = await this.axiosInstance.post<LoginResponse>('/api/auth/login', credentials);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<LoginResponse>;
        return axiosError.response?.data || {
          success: false,
          message: 'Error de conexión con el servidor'
        };
      }
      return {
        success: false,
        message: 'Error desconocido'
      };
    }
  }

  async verifyTwoFactor(userId: string, twoFactorData: TwoFactorFormData): Promise<VerifyResponse> {
    try {
      const response = await this.axiosInstance.post<VerifyResponse>('/api/auth/verify-2fa', {
        userId,
        code: twoFactorData.code
      });

      if (response.data.success && response.data.token) {
        this.setToken(response.data.token);
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<VerifyResponse>;
        return axiosError.response?.data || {
          success: false,
          message: 'Error de conexión con el servidor'
        };
      }
      return {
        success: false,
        message: 'Error desconocido'
      };
    }
  }

  async getCurrentUser(): Promise<any> {
    try {
      const response = await this.axiosInstance.get('/api/auth/me');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  setToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  logout(): void {
    localStorage.removeItem('authToken');
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }
}

const authService = new AuthService();
export default authService;
