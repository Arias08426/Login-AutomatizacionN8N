import { Request, Response } from 'express';
import authService from '../services/auth.service';
import { LoginRequest, VerifyTwoFactorRequest } from '../types/auth.types';

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const loginData: LoginRequest = req.body;

      if (!loginData.username || !loginData.password) {
        return res.status(400).json({
          success: false,
          message: 'Usuario y contraseña son requeridos'
        });
      }

      console.log(`[CONTROLLER] Intento de login para usuario: ${loginData.username}`);

      const user = await authService.validateCredentials(loginData);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Credenciales inválidas'
        });
      }

      const twoFactorInitiated = await authService.initiateTwoFactor(user);

      if (!twoFactorInitiated) {
        return res.status(500).json({
          success: false,
          message: 'Error al enviar el código de verificación. Por favor, intenta de nuevo.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Código de verificación enviado a Telegram',
        userId: user.id
      });
    } catch (error) {
      console.error('[CONTROLLER] Error en login:', error);
      return res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * POST /api/auth/verify-2fa
   * Verifica el código 2FA y completa la autenticación
   */
  async verifyTwoFactor(req: Request, res: Response) {
    try {
      const verifyData: VerifyTwoFactorRequest = req.body;

      // Validar datos de entrada
      if (!verifyData.userId || !verifyData.code) {
        return res.status(400).json({
          success: false,
          message: 'Usuario y código son requeridos'
        });
      }

      console.log(`[CONTROLLER] Verificación 2FA para usuario: ${verifyData.userId}`);

      // Verificar código 2FA
      const isValid = authService.verifyTwoFactorCode(verifyData.userId, verifyData.code);

      if (!isValid) {
        return res.status(401).json({
          success: false,
          message: 'Código inválido o expirado'
        });
      }

      // Obtener usuario
      const user = authService.getUserById(verifyData.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      // Generar token JWT
      const token = authService.generateToken(user);

      return res.status(200).json({
        success: true,
        message: 'Autenticación exitosa',
        token,
        userId: user.id,
        username: user.username
      });
    } catch (error) {
      console.error('[CONTROLLER] Error en verify-2fa:', error);
      return res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * GET /api/auth/me
   * Obtiene información del usuario autenticado (protegido)
   */
  async getCurrentUser(req: Request, res: Response) {
    try {
      const userPayload = (req as any).user;

      if (!userPayload) {
        return res.status(401).json({
          success: false,
          message: 'No autenticado'
        });
      }

      const user = authService.getUserById(userPayload.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      // No devolver la contraseña
      return res.status(200).json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        }
      });
    } catch (error) {
      console.error('[CONTROLLER] Error en getCurrentUser:', error);
      return res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}
