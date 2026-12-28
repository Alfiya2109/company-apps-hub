import { useEffect, useState } from 'react';
import { Building2, Plus, Search, Database } from 'lucide-react';
import AppCard from './components/AppCard';
import AddAppModal from './components/AddAppModal';
import {
  checkHealth,
  createApplication,
  fetchApplications,
  logAppLaunch,
} from './services/api';

const CATEGORIES = ['All', 'HR', 'Sales', 'Finance', 'Operations', 'IT', 'Analytics'];

export default function App() {
  const [apps, setApps] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeAppBanner, setActiveAppBanner] = useState(null);

  const loadApps = async (category = selectedCategory, searchTerm = search) => {
    setLoading(true);
    try {
      const data = await fetchApplications({ category, search: searchTerm });
      setApps(data);
    } catch {
      setApps([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth()
      .then((res) => setDbStatus(res.database === 'connected' ? 'connected' : 'disconnected'))
      .catch(() => setDbStatus('disconnected'));
  }, []);

  useEffect(() => {
    loadApps(selectedCategory, search);
  }, [selectedCategory, search]);

  const handleLaunch = async (app) => {
    try {
      await logAppLaunch(app.id);
    } catch {
      // Ignore logging errors in UI
    }

    if (app.app_url.startsWith('http://') || app.app_url.startsWith('https://')) {
      window.open(app.app_url, '_blank', 'noopener,noreferrer');
    } else {
      setActiveAppBanner(`Launched "${app.name}" (${app.app_url})`);
    }
  };

  const handleCreateApp = async (payload) => {
    await createApplication(payload);
    await loadApps(selectedCategory, search);
  };

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="brand">
          <div className="brand-logo">
            <Building2 size={22} />
          </div>
          <div>
            <h1>Company Apps Hub</h1>
            <p>All internal company applications in one unified workspace</p>
          </div>
        </div>

        <div className="header-actions">
          <div className={`db-pill db-${dbStatus}`}>
            <Database size={14} />
            <span>PostgreSQL: {dbStatus}</span>
          </div>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus size={16} />
            <span>Add App</span>
          </button>
        </div>
      </header>

      <main className="portal-main">
        {activeAppBanner && (
          <div className="launch-banner">
            <span>{activeAppBanner}</span>
            <button type="button" onClick={() => setActiveAppBanner(null)}>
              Dismiss
            </button>
          </div>
        )}

        <section className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search company apps..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="category-tabs">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={selectedCategory === category ? 'tab active' : 'tab'}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {loading ? (
          <div className="empty-state">Loading applications...</div>
        ) : apps.length === 0 ? (
          <div className="empty-state">
            No applications found. Start the backend and seed PostgreSQL, or click &quot;Add App&quot;.
          </div>
        ) : (
          <section className="apps-grid">
            {apps.map((app) => (
              <AppCard key={app.id} app={app} onLaunch={handleLaunch} />
            ))}
          </section>
        )}
      </main>

      <AddAppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateApp}
      />
    </div>
  );
}
