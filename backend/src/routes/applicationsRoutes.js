import { Router } from 'express';
import {
  listApplications,
  createApplication,
  updateApplicationStatus,
  deleteApplication,
  logApplicationLaunch,
} from '../controllers/applicationsController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listApplications);
router.post('/', requireRole('admin'), createApplication);
router.patch('/:id/status', requireRole('admin'), updateApplicationStatus);
router.delete('/:id', requireRole('admin'), deleteApplication);
router.post('/:id/launch', logApplicationLaunch);

export default router;
