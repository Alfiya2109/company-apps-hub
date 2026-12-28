import { query } from '../config/db.js';

export const listEmployees = async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.full_name, u.email, u.role, u.is_active, d.name AS department_name, u.created_at
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       ORDER BY u.full_name ASC`
    );
    res.json({ employees: result.rows });
  } catch (err) {
    next(err);
  }
};

export const listLeaves = async (req, res, next) => {
  try {
    const isReviewer = ['admin', 'manager'].includes(req.user.role);
    const values = [];
    let whereClause = '';

    if (!isReviewer) {
      values.push(req.user.id);
      whereClause = 'WHERE lr.user_id = $1';
    }

    const result = await query(
      `SELECT lr.id, lr.user_id, u.full_name AS employee_name, u.email AS employee_email,
              d.name AS department_name, lr.leave_type, lr.start_date, lr.end_date,
              lr.reason, lr.status, lr.created_at,
              r.full_name AS reviewed_by_name
       FROM leave_requests lr
       INNER JOIN users u ON u.id = lr.user_id
       LEFT JOIN departments d ON d.id = u.department_id
       LEFT JOIN users r ON r.id = lr.reviewed_by
       ${whereClause}
       ORDER BY lr.created_at DESC`,
      values
    );

    res.json({ leaves: result.rows });
  } catch (err) {
    next(err);
  }
};

export const applyLeave = async (req, res, next) => {
  try {
    const { leave_type, start_date, end_date, reason = '' } = req.body;
    const allowedTypes = ['Casual', 'Sick', 'Earned', 'Work From Home'];

    if (!leave_type || !start_date || !end_date) {
      return res.status(400).json({ error: 'leave_type, start_date, and end_date are required.' });
    }
    if (!allowedTypes.includes(leave_type)) {
      return res.status(400).json({ error: `leave_type must be one of: ${allowedTypes.join(', ')}` });
    }
    if (new Date(end_date) < new Date(start_date)) {
      return res.status(400).json({ error: 'end_date cannot be earlier than start_date.' });
    }

    const result = await query(
      `INSERT INTO leave_requests (user_id, leave_type, start_date, end_date, reason)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, leave_type, start_date, end_date, reason.trim()]
    );

    res.status(201).json({ leave: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

export const updateLeaveStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'status must be approved or rejected.' });
    }

    const result = await query(
      `UPDATE leave_requests
       SET status = $1, reviewed_by = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status, req.user.id, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Leave request not found.' });
    }

    res.json({ leave: result.rows[0] });
  } catch (err) {
    next(err);
  }
};
