import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { verifyToken } from '../middleware/auth.middleware';

const router = Router();
const authController = new AuthController();

router.post('/login', (req, res) => authController.login(req, res));

router.post('/verify-2fa', (req, res) => authController.verifyTwoFactor(req, res));

router.get('/me', verifyToken, (req, res) => authController.getCurrentUser(req, res));

export default router;
