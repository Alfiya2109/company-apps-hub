import { query } from '../config/db.js';

const WORKING_DAYS_PER_MONTH = 22;

export const listAttendance = async (req, res, next) => {
  try {
    const isReviewer = ['admin', 'manager'].includes(req.user.role);
    const values = [];
    let whereClause = '';

    if (!isReviewer) {
      values.push(req.user.id);
      whereClause = 'WHERE al.user_id = $1';
    }

    const result = await query(
      `SELECT al.id, al.user_id, u.full_name AS employee_name, u.email AS employee_email,
              d.name AS department_name, al.work_date, al.clock_in, al.clock_out,
              al.total_hours, al.status, al.remarks
       FROM attendance_logs al
       INNER JOIN users u ON u.id = al.user_id
       LEFT JOIN departments d ON d.id = u.department_id
       ${whereClause}
       ORDER BY al.work_date DESC, al.id DESC
       LIMIT 100`,
      values
    );

    res.json({ attendance: result.rows });
  } catch (err) {
    next(err);
  }
};

export const clockIn = async (req, res, next) => {
  try {
    const existing = await query(
      `SELECT id, clock_in, clock_out FROM attendance_logs
       WHERE user_id = $1 AND work_date = CURRENT_DATE`,
      [req.user.id]
    );

    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'You have already clocked in today.' });
    }

    const result = await query(
      `INSERT INTO attendance_logs (user_id, work_date, clock_in, status, remarks)
       VALUES ($1, CURRENT_DATE, NOW(), 'in_progress', 'Logged in for today')
       RETURNING *`,
      [req.user.id]
    );

    res.status(201).json({ attendance: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

export const clockOut = async (req, res, next) => {
  try {
    const existing = await query(
      `SELECT id, clock_in, clock_out FROM attendance_logs
       WHERE user_id = $1 AND work_date = CURRENT_DATE`,
      [req.user.id]
    );

    if (existing.rowCount === 0) {
      return res.status(400).json({ error: 'Please clock in first before clocking out.' });
    }
    if (existing.rows[0].clock_out) {
      return res.status(409).json({ error: 'You have already clocked out today.' });
    }

    const salaryRes = await query(
      'SELECT min_daily_hours FROM salary_structures WHERE user_id = $1',
      [req.user.id]
    );
    const minHours = Number(salaryRes.rows[0]?.min_daily_hours ?? 8.0);

    const hoursRes = await query(
      `SELECT ROUND(EXTRACT(EPOCH FROM (NOW() - clock_in)) / 3600.0, 2) AS hours
       FROM attendance_logs WHERE id = $1`,
      [existing.rows[0].id]
    );
    const totalHours = Number(hoursRes.rows[0].hours || 0);
    const status = totalHours >= minHours ? 'present' : 'absent';
    const remarks =
      status === 'present'
        ? `Completed ${totalHours} hrs (>= ${minHours} hrs required)`
        : `Auto-marked Absent: worked ${totalHours} hrs (< ${minHours} hrs required)`;

    const updated = await query(
      `UPDATE attendance_logs
       SET clock_out = NOW(), total_hours = $1, status = $2, remarks = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [totalHours, status, remarks, existing.rows[0].id]
    );

    res.json({ attendance: updated.rows[0] });
  } catch (err) {
    next(err);
  }
};

export const updateAttendanceRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { total_hours, status, remarks } = req.body;

    const existing = await query('SELECT * FROM attendance_logs WHERE id = $1', [id]);
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Attendance record not found.' });
    }

    const hoursVal = total_hours !== undefined ? Number(total_hours) : Number(existing.rows[0].total_hours);
    const autoStatus = status || (hoursVal >= 8 ? 'present' : 'absent');
    const finalRemarks =
      remarks ??
      (autoStatus === 'present'
        ? `Updated: ${hoursVal} hrs (>= 8 hrs)`
        : `Updated as Absent: ${hoursVal} hrs (< 8 hrs)`);

    const updated = await query(
      `UPDATE attendance_logs
       SET total_hours = $1, status = $2, remarks = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [hoursVal, autoStatus, finalRemarks, id]
    );

    res.json({ attendance: updated.rows[0] });
  } catch (err) {
    next(err);
  }
};

export const listSalaryAndPayroll = async (req, res, next) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const isReviewer = ['admin', 'manager'].includes(req.user.role);

    const payrollParams = [month];
    let payrollWhere = 'WHERE pr.pay_month = $1';
    if (!isReviewer) {
      payrollParams.push(req.user.id);
      payrollWhere += ' AND pr.user_id = $2';
    }

    const payrollRes = await query(
      `SELECT pr.*, u.full_name AS employee_name, u.email AS employee_email,
              d.name AS department_name
       FROM payroll_records pr
       INNER JOIN users u ON u.id = pr.user_id
       LEFT JOIN departments d ON d.id = u.department_id
       ${payrollWhere}
       ORDER BY u.full_name ASC`,
      payrollParams
    );

    let salaries = [];
    if (isReviewer) {
      const salRes = await query(
        `SELECT u.id AS user_id, u.full_name, u.email, u.role, d.name AS department_name,
                COALESCE(ss.base_salary, 30000.00) AS base_salary,
                COALESCE(ss.attendance_bonus, 3000.00) AS attendance_bonus,
                COALESCE(ss.min_daily_hours, 8.00) AS min_daily_hours
         FROM users u
         LEFT JOIN departments d ON d.id = u.department_id
         LEFT JOIN salary_structures ss ON ss.user_id = u.id
         ORDER BY u.full_name ASC`
      );
      salaries = salRes.rows;
    }

    res.json({ month, payroll: payrollRes.rows, salaries });
  } catch (err) {
    next(err);
  }
};

export const upsertSalaryStructure = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { base_salary, attendance_bonus, min_daily_hours = 8 } = req.body;

    if (base_salary === undefined || attendance_bonus === undefined) {
      return res.status(400).json({ error: 'base_salary and attendance_bonus are required.' });
    }

    const result = await query(
      `INSERT INTO salary_structures (user_id, base_salary, attendance_bonus, min_daily_hours, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET
         base_salary = EXCLUDED.base_salary,
         attendance_bonus = EXCLUDED.attendance_bonus,
         min_daily_hours = EXCLUDED.min_daily_hours,
         updated_at = NOW()
       RETURNING *`,
      [userId, Number(base_salary), Number(attendance_bonus), Number(min_daily_hours)]
    );

    res.json({ salary: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

export const generateMonthlyPayroll = async (req, res, next) => {
  try {
    const payMonth = req.body?.month || new Date().toISOString().slice(0, 7);

    const usersRes = await query(
      `SELECT u.id, COALESCE(ss.base_salary, 30000.00) AS base_salary,
              COALESCE(ss.attendance_bonus, 3000.00) AS attendance_bonus
       FROM users u
       LEFT JOIN salary_structures ss ON ss.user_id = u.id
       WHERE u.is_active = TRUE`
    );

    const generated = [];
    for (const emp of usersRes.rows) {
      const attRes = await query(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'present')::int AS present_days,
           COUNT(*) FILTER (WHERE status = 'absent')::int AS absent_days
         FROM attendance_logs
         WHERE user_id = $1 AND TO_CHAR(work_date, 'YYYY-MM') = $2`,
        [emp.id, payMonth]
      );

      const presentDays = attRes.rows[0]?.present_days || 0;
      const absentDays = attRes.rows[0]?.absent_days || 0;
      const baseSalary = Number(emp.base_salary);
      const configuredBonus = Number(emp.attendance_bonus);

      const dailyRate = baseSalary / WORKING_DAYS_PER_MONTH;
      const deductionAmount = Math.min(baseSalary, Number((absentDays * dailyRate).toFixed(2)));

      const eligibleForBonus = presentDays >= 1 && absentDays === 0;
      const bonusAmount = eligibleForBonus ? configuredBonus : 0;
      const bonusReason = eligibleForBonus
        ? 'Auto Bonus: Zero absences this month'
        : absentDays > 0
        ? `No bonus (${absentDays} absent day(s))`
        : 'No bonus (no present days logged)';

      const netSalary = Math.max(0, Number((baseSalary - deductionAmount + bonusAmount).toFixed(2)));

      const upsertRes = await query(
        `INSERT INTO payroll_records
           (user_id, pay_month, base_salary, present_days, absent_days, deduction_amount, bonus_amount, net_salary, bonus_reason, generated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
         ON CONFLICT (user_id, pay_month)
         DO UPDATE SET
           base_salary = EXCLUDED.base_salary,
           present_days = EXCLUDED.present_days,
           absent_days = EXCLUDED.absent_days,
           deduction_amount = EXCLUDED.deduction_amount,
           bonus_amount = EXCLUDED.bonus_amount,
           net_salary = EXCLUDED.net_salary,
           bonus_reason = EXCLUDED.bonus_reason,
           generated_at = NOW()
         RETURNING *`,
        [emp.id, payMonth, baseSalary, presentDays, absentDays, deductionAmount, bonusAmount, netSalary, bonusReason]
      );

      generated.push(upsertRes.rows[0]);
    }

    res.status(201).json({ month: payMonth, count: generated.length, payroll: generated });
  } catch (err) {
    next(err);
  }
};
