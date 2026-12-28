import { query } from '../config/db.js';

export const listApplications = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const isAdmin = req.user?.role === 'admin';
    const conditions = [];
    const values = [];

    if (!isAdmin) {
      values.push(req.user.id);
      conditions.push(`ua.user_id = $${values.length}`);
    }

    if (category && category !== 'All') {
      values.push(category);
      conditions.push(`a.category = $${values.length}`);
    }

    if (search) {
      values.push(`%${search.trim()}%`);
      conditions.push(`(a.name ILIKE $${values.length} OR a.description ILIKE $${values.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const accessJoin = isAdmin
      ? `LEFT JOIN user_app_access ua ON ua.application_id = a.id AND ua.user_id = ${Number(req.user.id)}`
      : `INNER JOIN user_app_access ua ON ua.application_id = a.id`;

    const sql = `
      SELECT a.id, a.slug, a.name, a.description, a.category, a.app_url, a.icon_name, a.status, a.is_internal, a.created_at,
             COALESCE(ua.access_level, 'admin') AS access_level
      FROM applications a
      ${accessJoin}
      ${whereClause}
      ORDER BY a.name ASC
    `;

    const result = await query(sql, values);
    res.json({ applications: result.rows });
  } catch (err) {
    next(err);
  }
};

export const createApplication = async (req, res, next) => {
  try {
    const { slug, name, description, category, app_url, icon_name = 'grid', status = 'active' } = req.body;

    if (!slug || !name || !category || !app_url) {
      return res.status(400).json({ error: 'slug, name, category, and app_url are required.' });
    }

    const result = await query(
      `INSERT INTO applications (slug, name, description, category, app_url, icon_name, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [slug.trim(), name.trim(), description || '', category.trim(), app_url.trim(), icon_name, status]
    );

    res.status(201).json({ application: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An application with this slug already exists.' });
    }
    next(err);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ['active', 'maintenance', 'inactive'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
    }

    const result = await query(
      `UPDATE applications SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    res.json({ application: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM applications WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    res.json({ deletedId: result.rows[0].id });
  } catch (err) {
    next(err);
  }
};

export const logApplicationLaunch = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || null;

    await query(
      'INSERT INTO app_launch_logs (user_id, application_id) VALUES ($1, $2)',
      [userId, id]
    );

    res.status(201).json({ logged: true });
  } catch (err) {
    next(err);
  }
};
