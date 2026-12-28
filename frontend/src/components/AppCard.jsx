import {
  Users,
  Briefcase,
  Wallet,
  Boxes,
  Headset,
  BarChart3,
  LayoutGrid,
  ExternalLink,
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

export default function AppCard({ app, onLaunch }) {
  const Icon = ICON_MAP[app.icon_name] || LayoutGrid;
  const isAvailable = app.status === 'active';

  return (
    <article className="app-card">
      <div className="app-card-top">
        <div className="app-icon-wrap">
          <Icon size={22} />
        </div>
        <span className={`status-badge status-${app.status}`}>
          {app.status}
        </span>
      </div>

      <div className="app-card-body">
        <span className="app-category">{app.category}</span>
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
          <span>{isAvailable ? 'Open App' : 'Unavailable'}</span>
          {isAvailable && <ExternalLink size={15} />}
        </button>
      </div>
    </article>
  );
}
