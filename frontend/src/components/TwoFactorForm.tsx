import React, { useState, useEffect } from 'react';
import { Shield, Clock, AlertCircle, Loader2, ArrowLeft, Info } from 'lucide-react';
import { TwoFactorFormData } from '../types/auth.types';
import './TwoFactorForm.css';

interface TwoFactorFormProps {
  userId: string;
  onVerifySuccess: (token: string, username: string) => void;
  onVerifyError: (message: string) => void;
  onBack: () => void;
}

const TwoFactorForm: React.FC<TwoFactorFormProps> = ({
  userId,
  onVerifySuccess,
  onVerifyError,
  onBack
}) => {
  const [formData, setFormData] = useState<TwoFactorFormData>({ code: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutos en segundos

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onVerifyError('El código ha expirado. Por favor, inicia sesión nuevamente.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onVerifyError]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setFormData({ code: value });
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.code.length !== 6) {
      setError('El código debe tener 6 dígitos');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const authService = (await import('../services/authService')).default;
      const response = await authService.verifyTwoFactor(userId, formData);

      if (response.success && response.token && response.username) {
        onVerifySuccess(response.token, response.username);
      } else {
        setError(response.message || 'Código inválido');
        onVerifyError(response.message || 'Código inválido');
      }
    } catch (error) {
      const errorMsg = 'Error de conexión con el servidor';
      setError(errorMsg);
      onVerifyError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="twofa-container">
      <div className="twofa-card">
        <div className="twofa-header">
          <div className="twofa-icon">
            <Shield size={40} strokeWidth={2} />
          </div>
          <h2>Verificación 2FA</h2>
          <p className="twofa-subtitle">Ingresa el código enviado a tu Telegram</p>
        </div>

        <div className="timer-display">
          <Clock size={20} strokeWidth={2} />
          <div className="timer-text">
            Tiempo restante: <strong>{formatTime(timeLeft)}</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="twofa-form">
          <div className="code-input-group">
            <label htmlFor="code">Código de verificación</label>
            <input
              type="text"
              id="code"
              name="code"
              value={formData.code}
              onChange={handleInputChange}
              placeholder="000000"
              maxLength={6}
              disabled={isLoading}
              className={`code-input ${error ? 'error' : ''}`}
              autoComplete="off"
              autoFocus
            />
            <div className="code-dots">
              {[0, 1, 2, 3, 4, 5].map(i => (
                <div
                  key={i}
                  className={`dot ${formData.code[i] ? 'filled' : ''}`}
                >
                  {formData.code[i] || ''}
                </div>
              ))}
            </div>
            {error && (
              <span className="field-error">
                <AlertCircle size={16} />
                {error}
              </span>
            )}
          </div>

          <div className="button-group">
            <button
              type="submit"
              className="submit-button"
              disabled={isLoading || formData.code.length !== 6}
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="spinner" />
                  Verificando...
                </>
              ) : (
                'Verificar Código'
              )}
            </button>

            <button
              type="button"
              className="back-button"
              onClick={onBack}
              disabled={isLoading}
            >
              <ArrowLeft size={18} />
              Volver al Login
            </button>
          </div>
        </form>

        <div className="twofa-footer">
          <div className="info-text">
            <Info size={16} />
            <span>El código expira en 5 minutos</span>
          </div>
          <p className="help-text">
            ¿No recibiste el código? Verifica tu chat de Telegram
          </p>
        </div>
      </div>
    </div>
  );
};

export default TwoFactorForm;
