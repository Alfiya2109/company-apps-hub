import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Applications Hub</h2>
          <p>
            Welcome back, <strong>{user?.full_name}</strong>. Launch any application assigned to your account.
          </p>
        </div>

        {user?.role === 'admin' && (
          <button
            type="button"
            className="primary-btn"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus size={16} />
            <span>Add App</span>
          </button>
        )}
      </div>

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
