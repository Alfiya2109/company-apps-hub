import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Layers, Plus, Search, Sparkles, CheckCircle2 } from 'lucide-react';
import AppCard from '../components/AppCard';
import AddAppModal from '../components/AddAppModal';
import { useAuth } from '../context/AuthContext';
import { createApplication, fetchApplications, logAppLaunch } from '../services/api';

const CATEGORIES = ['All', 'HR', 'Sales', 'Finance', 'Operations', 'IT', 'Analytics'];

export default function AppsHubPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { refreshApps } = useOutletContext() || {};
  const [apps, setApps] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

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
    loadApps(selectedCategory, search);
  }, [selectedCategory, search]);

  const handleLaunch = async (app) => {
    try {
      await logAppLaunch(app.id);
    } catch {
      // Ignore logging errors
    }

    if (app.app_url.startsWith('http://') || app.app_url.startsWith('https://')) {
      window.open(app.app_url, '_blank', 'noopener,noreferrer');
    } else {
      navigate(app.app_url);
    }
  };

  const handleCreateApp = async (payload) => {
    await createApplication(payload);
    await loadApps(selectedCategory, search);
    if (refreshApps) refreshApps();
  };

  const activeCount = apps.filter((a) => a.status === 'active').length;

  return (
    <div>
      <section className="hub-hero">
        <div className="hub-hero-copy">
          <span className="hero-eyebrow">
            <Sparkles size={13} />
            Unified Company Portal
          </span>
          <h2>Welcome back, {user?.full_name}</h2>
          <p>
            Access all your company tools, internal portals, and workflows from one modern workspace.
          </p>
        </div>

        <div className="hub-hero-right">
          <div className="hero-mini-stats">
            <div className="mini-stat">
              <Layers size={16} />
              <div>
                <strong>{apps.length}</strong>
                <span>Total Apps</span>
              </div>
            </div>
            <div className="mini-stat">
              <CheckCircle2 size={16} />
              <div>
                <strong>{activeCount}</strong>
                <span>Active Now</span>
              </div>
            </div>
          </div>

          {user?.role === 'admin' && (
            <button
              type="button"
              className="hero-add-btn"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus size={16} />
              <span>Add New App</span>
            </button>
          )}
        </div>
      </section>

      <section className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search company apps by name or description..."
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
          No applications assigned or matching your filter.
        </div>
      ) : (
        <section className="apps-grid">
          {apps.map((app) => (
            <AppCard key={app.id} app={app} onLaunch={handleLaunch} />
          ))}
        </section>
      )}

      <AddAppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateApp}
      />
    </div>
  );
}
