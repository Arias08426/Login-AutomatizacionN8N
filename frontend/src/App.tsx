import React, { useState } from 'react';
import { CheckCircle, User, Key, LogOut } from 'lucide-react';
import LoginForm from './components/LoginForm';
import TwoFactorForm from './components/TwoFactorForm';
import './App.css';

type AppState = 'login' | '2fa' | 'authenticated';

interface AuthData {
  userId: string | null;
  token: string | null;
  username: string | null;
}

function App() {
  const [appState, setAppState] = useState<AppState>('login');
  const [authData, setAuthData] = useState<AuthData>({
    userId: null,
    token: null,
    username: null
  });
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleLoginSuccess = (userId: string) => {
    setAuthData(prev => ({ ...prev, userId }));
    setAppState('2fa');
    showNotification('success', 'Código enviado a Telegram');
  };

  const handleLoginError = (message: string) => {
    showNotification('error', message);
  };

  const handleVerifySuccess = (token: string, username: string) => {
    setAuthData(prev => ({ ...prev, token, username }));
    setAppState('authenticated');
    showNotification('success', `Bienvenido, ${username}!`);
  };

  const handleVerifyError = (message: string) => {
    showNotification('error', message);
  };

  const handleBack = () => {
    setAppState('login');
    setAuthData({ userId: null, token: null, username: null });
  };

  const handleLogout = () => {
    const authService = require('./services/authService').default;
    authService.logout();
    setAppState('login');
    setAuthData({ userId: null, token: null, username: null });
    showNotification('success', 'Sesión cerrada');
  };

  return (
    <div className="app">
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {appState === 'login' && (
        <LoginForm
          onLoginSuccess={handleLoginSuccess}
          onLoginError={handleLoginError}
        />
      )}

      {appState === '2fa' && authData.userId && (
        <TwoFactorForm
          userId={authData.userId}
          onVerifySuccess={handleVerifySuccess}
          onVerifyError={handleVerifyError}
          onBack={handleBack}
        />
      )}

      {appState === 'authenticated' && (
        <div className="dashboard-container">
          <div className="dashboard-card">
            <div className="dashboard-header">
              <div className="success-icon">
                <CheckCircle size={40} strokeWidth={2} />
              </div>
              <h1>¡Autenticación Exitosa!</h1>
              <p className="welcome-text">Has iniciado sesión correctamente</p>
            </div>

            <div className="user-info">
              <div className="info-row">
                <span className="info-label">
                  <User size={16} /> Usuario
                </span>
                <span className="info-value">{authData.username}</span>
              </div>
              <div className="info-row">
                <span className="info-label">
                  <Key size={16} /> ID
                </span>
                <span className="info-value">{authData.userId}</span>
              </div>
            </div>

            <button className="logout-button" onClick={handleLogout}>
              <LogOut size={20} />
              Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
