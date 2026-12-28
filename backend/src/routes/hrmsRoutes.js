import { Router } from 'express';
import {
  listEmployees,
  listLeaves,
  applyLeave,
  updateLeaveStatus,
} from '../controllers/hrmsController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/employees', listEmployees);
router.get('/leaves', listLeaves);
router.post('/leaves', applyLeave);
router.patch('/leaves/:id/status', requireRole('admin', 'manager'), updateLeaveStatus);

export default router;
