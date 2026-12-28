import { Router } from 'express';
import {
  listApplications,
  createApplication,
  updateApplicationStatus,
  deleteApplication,
  logApplicationLaunch,
} from '../controllers/applicationsController.js';

const router = Router();

router.get('/', listApplications);
router.post('/', createApplication);
router.patch('/:id/status', updateApplicationStatus);
router.delete('/:id', deleteApplication);
router.post('/:id/launch', logApplicationLaunch);

export default router;
