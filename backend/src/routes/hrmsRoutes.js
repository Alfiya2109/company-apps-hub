import { Router } from 'express';
import {
  listEmployees,
  listLeaves,
  applyLeave,
  updateLeaveStatus,
} from '../controllers/hrmsController.js';
import {
  listAttendance,
  clockIn,
  clockOut,
  updateAttendanceRecord,
  listSalaryAndPayroll,
  upsertSalaryStructure,
  generateMonthlyPayroll,
} from '../controllers/attendancePayrollController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

// Employees & Leaves
router.get('/employees', listEmployees);
router.get('/leaves', listLeaves);
router.post('/leaves', applyLeave);
router.patch('/leaves/:id/status', requireRole('admin', 'manager'), updateLeaveStatus);

// Attendance (Login/Logout & 8-Hour Auto-Absent Rule)
router.get('/attendance', listAttendance);
router.post('/attendance/clock-in', clockIn);
router.post('/attendance/clock-out', clockOut);
router.patch('/attendance/:id', requireRole('admin', 'manager'), updateAttendanceRecord);

// Salary & Bonus Automation
router.get('/payroll', listSalaryAndPayroll);
router.put('/salary/:userId', requireRole('admin', 'manager'), upsertSalaryStructure);
router.post('/payroll/generate', requireRole('admin', 'manager'), generateMonthlyPayroll);

export default router;
