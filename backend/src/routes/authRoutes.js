import { Router } from 'express';
import { register, login, getCurrentUser, listUsers } from '../controllers/authController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, getCurrentUser);
router.get('/users', requireAuth, requireRole('admin'), listUsers);

export default router;
