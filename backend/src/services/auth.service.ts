import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, LoginRequest, TwoFactorCode, JWTPayload } from '../types/auth.types';
import { N8nService } from './n8n.service';

export class AuthService {
  private users: Map<string, User>;
  private twoFactorCodes: Map<string, TwoFactorCode>;
  private n8nService: N8nService;
  private jwtSecret: string;
  private codeExpiryTime: number;

  constructor() {
    this.users = new Map();
    this.twoFactorCodes = new Map();
    this.n8nService = new N8nService();
    this.jwtSecret = process.env.JWT_SECRET || 'default-secret-change-in-production';
    this.codeExpiryTime = parseInt(process.env.TWO_FACTOR_CODE_EXPIRY || '300000');
    this.initializeTestUsers();
  }

  private async initializeTestUsers() {
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    
    this.users.set('admin', {
      id: 'user-001',
      username: 'admin',
      password: hashedPassword,
      telegramChatId: '6411096863',
      email: 'admin@example.com'
    });

    const hashedPassword2 = await bcrypt.hash('Test123!', 10);
    this.users.set('testuser', {
      id: 'user-002',
      username: 'testuser',
      password: hashedPassword2,
      telegramChatId: '6411096863',
      email: 'test@example.com'
    });
  }

  async validateCredentials(loginData: LoginRequest): Promise<User | null> {
    const user = this.users.get(loginData.username);
    
    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
    
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  private generateTwoFactorCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async initiateTwoFactor(user: User): Promise<boolean> {
    const code = this.generateTwoFactorCode();
    const expiresAt = Date.now() + this.codeExpiryTime;

    this.twoFactorCodes.set(user.id, {
      code,
      userId: user.id,
      expiresAt
    });

    console.log(`[AUTH] Código 2FA: ${code} (expira en ${this.codeExpiryTime / 1000}s)`);

    const sent = await this.n8nService.sendTwoFactorCode(
      user.id,
      user.telegramChatId,
      code
    );

    if (!sent) {
      console.warn('[AUTH] No se pudo enviar el código 2FA a Telegram');
      console.warn(`[AUTH] MODO DESARROLLO: Usa este código para continuar: ${code}`);
    }

    setTimeout(() => {
      this.twoFactorCodes.delete(user.id);
    }, this.codeExpiryTime);

    return true;
  }

  verifyTwoFactorCode(userId: string, code: string): boolean {
    const storedCode = this.twoFactorCodes.get(userId);

    if (!storedCode) {
      return false;
    }

    if (Date.now() > storedCode.expiresAt) {
      this.twoFactorCodes.delete(userId);
      return false;
    }

    if (storedCode.code !== code) {
      return false;
    }

    this.twoFactorCodes.delete(userId);
    return true;
  }

  generateToken(user: User): string {
    const payload = {
      userId: user.id,
      username: user.username
    };

    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    const token = jwt.sign(payload, this.jwtSecret, { expiresIn } as jwt.SignOptions);
    return token;
  }

  verifyToken(token: string): JWTPayload | null {
    try {
      const payload = jwt.verify(token, this.jwtSecret) as JWTPayload;
      return payload;
    } catch (error) {
      return null;
    }
  }

  getUserById(userId: string): User | null {
    for (const user of this.users.values()) {
      if (user.id === userId) {
        return user;
      }
    }
    return null;
  }
}

export default new AuthService();
