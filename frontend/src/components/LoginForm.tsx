import React, { useState } from 'react';
import { LoginFormData } from '../types/auth.types';
import { Lock, User, AlertCircle, Loader2 } from 'lucide-react';
import './LoginForm.css';

interface LoginFormProps {
  onLoginSuccess: (userId: string) => void;
  onLoginError: (message: string) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess, onLoginError }) => {
  const [formData, setFormData] = useState<LoginFormData>({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginFormData> = {};

    if (!formData.username.trim()) {
      newErrors.username = 'El usuario es requerido';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name as keyof LoginFormData]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const authService = (await import('../services/authService')).default;
      const response = await authService.login(formData);

      if (response.success && response.userId) {
        onLoginSuccess(response.userId);
      } else {
        onLoginError(response.message || 'Credenciales inválidas');
      }
    } catch (error) {
      console.error('Error en login:', error);
      onLoginError('Error de conexión con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-form-container">
      <div className="login-form-card">
        <div className="login-header">
          <div className="login-icon">
            <Lock size={40} strokeWidth={1.5} />
          </div>
          <h2>Iniciar Sesión</h2>
          <p className="login-subtitle">Sistema de Autenticación 2FA</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">
              <User size={16} />
              Usuario
            </label>
            <div className="input-wrapper">
              <User className="input-icon" size={20} />
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Ingresa tu usuario"
                disabled={isLoading}
                autoComplete="username"
                className={errors.username ? 'input-error' : ''}
              />
            </div>
            {errors.username && (
              <span className="field-error">
                <AlertCircle size={14} />
                {errors.username}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">
              <Lock size={16} />
              Contraseña
            </label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Ingresa tu contraseña"
                disabled={isLoading}
                autoComplete="current-password"
                className={errors.password ? 'input-error' : ''}
              />
            </div>
            {errors.password && (
              <span className="field-error">
                <AlertCircle size={14} />
                {errors.password}
              </span>
            )}
          </div>

          <button 
            type="submit" 
            className="submit-button"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="spinner" size={20} />
                <span>Iniciando sesión...</span>
              </>
            ) : (
              <>
                <Lock size={20} />
                <span>Iniciar Sesión</span>
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <div className="test-credentials">
            <p className="credentials-title">Credenciales de prueba</p>
            <div className="credentials-grid">
              <div className="credential-item">
                <span className="credential-label">Usuario:</span>
                <span className="credential-value">admin</span>
              </div>
              <div className="credential-item">
                <span className="credential-label">Contraseña:</span>
                <span className="credential-value">Admin123!</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
