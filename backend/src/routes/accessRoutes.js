import { Router } from 'express';
import { grantAppAccess, revokeAppAccess } from '../controllers/accessController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.post('/', grantAppAccess);
router.delete('/:userId/:applicationId', revokeAppAccess);

export default router;
