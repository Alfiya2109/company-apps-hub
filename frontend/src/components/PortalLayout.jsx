import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  Database,
  Grid3x3,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { checkHealth, fetchApplications } from '../services/api';

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dbStatus, setDbStatus] = useState('checking');
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    checkHealth()
      .then((res) => setDbStatus(res.database === 'connected' ? 'connected' : 'disconnected'))
      .catch(() => setDbStatus('disconnected'));

    fetchApplications()
      .then(setApps)
      .catch(() => setApps([]));
  }, []);

  const handleSwitchApp = (app) => {
    setSwitcherOpen(false);
    if (app.app_url.startsWith('http://') || app.app_url.startsWith('https://')) {
      window.open(app.app_url, '_blank', 'noopener,noreferrer');
    } else {
      navigate(app.app_url);
    }
  };

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="header-left">
          <div className="switcher-wrap">
            <button
              type="button"
              className="switcher-btn"
              title="App Switcher"
              onClick={() => setSwitcherOpen((prev) => !prev)}
            >
              <Grid3x3 size={20} />
            </button>

            {switcherOpen && (
              <div className="switcher-dropdown">
                <div className="switcher-title">Company Apps</div>
                {apps.length === 0 ? (
                  <p className="switcher-empty">No apps assigned yet</p>
                ) : (
                  <div className="switcher-grid">
                    {apps.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        className="switcher-item"
                        onClick={() => handleSwitchApp(app)}
                      >
                        <span className="switcher-item-name">{app.name}</span>
                        <span className="switcher-item-cat">{app.category}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <Link to="/" className="brand brand-link">
            <div className="brand-logo">
              <Building2 size={20} />
            </div>
            <div>
              <h1>Company Apps Hub</h1>
              <p>Unified Enterprise Workspace</p>
            </div>
          </Link>
        </div>

        <div className="header-actions">
          <div className={`db-pill db-${dbStatus}`}>
            <Database size={14} />
            <span>PostgreSQL: {dbStatus}</span>
          </div>

          <div className="user-chip">
            <span className="user-name">{user?.full_name}</span>
            <span className="role-badge">{user?.role}</span>
          </div>

          <button type="button" className="secondary-btn logout-btn" onClick={logout}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <div className="portal-body">
        <aside className="portal-sidebar">
          <nav className="sidebar-nav">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              <LayoutDashboard size={17} />
              <span>All Apps Hub</span>
            </NavLink>

            {user?.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                <ShieldCheck size={17} />
                <span>Admin & Access</span>
              </NavLink>
            )}
          </nav>
        </aside>

        <main className="portal-main">
          <Outlet context={{ apps, refreshApps: () => fetchApplications().then(setApps).catch(() => {}) }} />
        </main>
      </div>
    </div>
  );
}
