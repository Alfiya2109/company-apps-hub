import {
  Users,
  Briefcase,
  Wallet,
  Boxes,
  Headset,
  BarChart3,
  LayoutGrid,
  ArrowUpRight,
} from 'lucide-react';

const ICON_MAP = {
  users: Users,
  briefcase: Briefcase,
  wallet: Wallet,
  boxes: Boxes,
  headset: Headset,
  'bar-chart': BarChart3,
  grid: LayoutGrid,
};

const CATEGORY_THEME = {
  HR: 'theme-indigo',
  Sales: 'theme-emerald',
  Finance: 'theme-amber',
  Operations: 'theme-cyan',
  IT: 'theme-rose',
  Analytics: 'theme-blue',
};

export default function AppCard({ app, onLaunch }) {
  const Icon = ICON_MAP[app.icon_name] || LayoutGrid;
  const isAvailable = app.status === 'active';
  const themeClass = CATEGORY_THEME[app.category] || 'theme-blue';

  return (
    <article className="app-card">
      <div className="app-card-top">
        <div className={`app-icon-wrap ${themeClass}`}>
          <Icon size={22} />
        </div>
        <span className={`status-badge status-${app.status}`}>
          <span className="status-dot" />
          {app.status}
        </span>
      </div>

      <div className="app-card-body">
        <span className={`app-category ${themeClass}-text`}>{app.category}</span>
        <h3>{app.name}</h3>
        <p>{app.description || 'Internal company application.'}</p>
      </div>

      <div className="app-card-footer">
        <button
          type="button"
          className="launch-btn"
          disabled={!isAvailable}
          onClick={() => onLaunch(app)}
        >
          <span>{isAvailable ? 'Launch App' : 'Under Maintenance'}</span>
          {isAvailable && <ArrowUpRight size={16} />}
        </button>
      </div>
    </article>
  );
}
