import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'dev_fallback_secret_change_me';

const signUserToken = (user) =>
  jwt.sign(
    {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department_id: user.department_id,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

export const register = async (req, res, next) => {
  try {
    const { full_name, email, password, role = 'employee', department_id = null } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'full_name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const allowedRoles = ['admin', 'manager', 'employee'];
    const safeRole = allowedRoles.includes(role) ? role : 'employee';
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (full_name, email, password_hash, role, department_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, role, department_id, is_active, created_at`,
      [full_name.trim(), email.trim().toLowerCase(), passwordHash, safeRole, department_id]
    );

    const user = result.rows[0];
    const token = signUserToken(user);

    res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const result = await query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.role, u.department_id, u.is_active,
              d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE u.email = $1`,
      [email.trim().toLowerCase()]
    );

    const user = result.rows[0];
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const safeUser = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      department_id: user.department_id,
      department_name: user.department_name,
    };

    const token = signUserToken(safeUser);
    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.full_name, u.email, u.role, u.department_id, d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

export const listUsers = async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.full_name, u.email, u.role, u.is_active, d.name AS department_name,
              COALESCE(
                json_agg(
                  json_build_object(
                    'application_id', a.id,
                    'application_name', a.name,
                    'access_level', ua.access_level
                  )
                ) FILTER (WHERE a.id IS NOT NULL),
                '[]'
              ) AS app_access
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       LEFT JOIN user_app_access ua ON ua.user_id = u.id
       LEFT JOIN applications a ON a.id = ua.application_id
       GROUP BY u.id, d.name
       ORDER BY u.id ASC`
    );

    res.json({ users: result.rows });
  } catch (err) {
    next(err);
  }
};
