import { useEffect, useState } from 'react';
import { ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import {
  fetchApplications,
  fetchUsers,
  grantAppAccess,
  revokeAppAccess,
  updateApplicationStatus,
} from '../services/api';

export default function AdminPanelPage() {
  const [users, setUsers] = useState([]);
  const [apps, setApps] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedAppId, setSelectedAppId] = useState('');
  const [accessLevel, setAccessLevel] = useState('viewer');
  const [message, setMessage] = useState('');

  const loadData = async () => {
    const [usersRes, appsRes] = await Promise.all([fetchUsers(), fetchApplications()]);
    setUsers(usersRes.users || []);
    setApps(appsRes || []);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  const handleGrant = async (e) => {
    e.preventDefault();
    if (!selectedUserId || !selectedAppId) return;
    await grantAppAccess({
      user_id: Number(selectedUserId),
      application_id: Number(selectedAppId),
      access_level: accessLevel,
    });
    setMessage('App access updated successfully.');
    await loadData();
  };

  const handleRevoke = async (userId, appId) => {
    await revokeAppAccess(userId, appId);
    setMessage('App access removed.');
    await loadData();
  };

  const handleStatusChange = async (appId, status) => {
    await updateApplicationStatus(appId, status);
    await loadData();
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h2>
            <ShieldCheck size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
            Admin & Access Control
          </h2>
          <p>Assign applications to employees and manage application availability.</p>
        </div>
      </div>

      {message && <div className="launch-banner">{message}</div>}

      <section className="admin-card">
        <h3>Grant App Access to User</h3>
        <form onSubmit={handleGrant} className="grant-form">
          <select
            required
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
          >
            <option value="">Select Employee...</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.full_name} ({u.role})
              </option>
            ))}
          </select>

          <select
            required
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(e.target.value)}
          >
            <option value="">Select Application...</option>
            {apps.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <select value={accessLevel} onChange={(e) => setAccessLevel(e.target.value)}>
            <option value="viewer">Viewer</option>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>

          <button type="submit" className="primary-btn">
            <UserPlus size={16} />
            <span>Grant Access</span>
          </button>
        </form>
      </section>

      <section className="admin-card">
        <h3>User Access Matrix</h3>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Role</th>
                <th>Department</th>
                <th>Assigned Apps</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.full_name}</strong>
                    <div className="muted">{u.email}</div>
                  </td>
                  <td>
                    <span className="role-badge">{u.role}</span>
                  </td>
                  <td>{u.department_name || '—'}</td>
                  <td>
                    {u.role === 'admin' ? (
                      <span className="muted">All Apps (Admin)</span>
                    ) : u.app_access?.length ? (
                      <div className="access-chips">
                        {u.app_access.map((item) => (
                          <span key={item.application_id} className="access-chip">
                            {item.application_name} ({item.access_level})
                            <button
                              type="button"
                              title="Revoke access"
                              onClick={() => handleRevoke(u.id, item.application_id)}
                            >
                              <Trash2 size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="muted">No apps assigned</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-card">
        <h3>Applications Status</h3>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Application</th>
                <th>Category</th>
                <th>Route / URL</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((app) => (
                <tr key={app.id}>
                  <td><strong>{app.name}</strong></td>
                  <td>{app.category}</td>
                  <td><code>{app.app_url}</code></td>
                  <td>
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    >
                      <option value="active">active</option>
                      <option value="maintenance">maintenance</option>
                      <option value="inactive">inactive</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
