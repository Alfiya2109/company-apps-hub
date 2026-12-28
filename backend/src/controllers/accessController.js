import { query } from '../config/db.js';

export const grantAppAccess = async (req, res, next) => {
  try {
    const { user_id, application_id, access_level = 'viewer' } = req.body;
    const allowed = ['viewer', 'editor', 'admin'];

    if (!user_id || !application_id) {
      return res.status(400).json({ error: 'user_id and application_id are required.' });
    }
    if (!allowed.includes(access_level)) {
      return res.status(400).json({ error: `access_level must be one of: ${allowed.join(', ')}` });
    }

    const result = await query(
      `INSERT INTO user_app_access (user_id, application_id, access_level)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, application_id)
       DO UPDATE SET access_level = EXCLUDED.access_level, granted_at = NOW()
       RETURNING *`,
      [user_id, application_id, access_level]
    );

    res.status(201).json({ access: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

export const revokeAppAccess = async (req, res, next) => {
  try {
    const { userId, applicationId } = req.params;
    const result = await query(
      'DELETE FROM user_app_access WHERE user_id = $1 AND application_id = $2 RETURNING id',
      [userId, applicationId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Access record not found.' });
    }

    res.json({ revoked: true });
  } catch (err) {
    next(err);
  }
};
