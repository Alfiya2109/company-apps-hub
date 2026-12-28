import { Link, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';

export default function AppWorkspacePage() {
  const { slug } = useParams();
  const { apps = [] } = useOutletContext() || {};
  const currentApp = apps.find((a) => a.app_url === `/apps/${slug}` || a.slug === slug);

  return (
    <div className="workspace-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        <span>Back to All Apps Hub</span>
      </Link>

      <div className="workspace-hero">
        <div className="app-icon-wrap">
          <Layers size={24} />
        </div>
        <div>
          <span className="app-category">{currentApp?.category || 'Internal Module'}</span>
          <h2>{currentApp?.name || slug.toUpperCase()}</h2>
          <p>{currentApp?.description || 'Internal company application workspace.'}</p>
        </div>
      </div>

      <div className="workspace-placeholder">
        <h3>Module Workspace Ready</h3>
        <p>
          Ye module abhi unified portal ke andar route <code>/apps/{slug}</code> par connected hai.
          Next phase mein hum iske andar is app ke real PostgreSQL tables aur forms (e.g. Leave Requests, IT Tickets, Invoices) build karenge.
        </p>
      </div>
    </div>
  );
}
