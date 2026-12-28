import { useState } from 'react';
import { X } from 'lucide-react';

const CATEGORIES = ['HR', 'Sales', 'Finance', 'Operations', 'IT', 'Analytics'];

export default function AddAppModal({ isOpen, onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '',
    slug: '',
    category: 'Operations',
    app_url: '',
    description: '',
    icon_name: 'grid',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleNameChange = (value) => {
    const generatedSlug = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    setForm((prev) => ({
      ...prev,
      name: value,
      slug: prev.slug ? prev.slug : generatedSlug,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onCreate(form);
      setForm({
        name: '',
        slug: '',
        category: 'Operations',
        app_url: '',
        description: '',
        icon_name: 'grid',
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h2>Add Company Application</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <label>
            App Name
            <input
              type="text"
              required
              placeholder="e.g. Employee Leave Portal"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
            />
          </label>

          <label>
            Slug (Unique ID)
            <input
              type="text"
              required
              placeholder="e.g. employee-leave-portal"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
          </label>

          <div className="form-row">
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Icon
              <select
                value={form.icon_name}
                onChange={(e) => setForm({ ...form, icon_name: e.target.value })}
              >
                <option value="grid">Grid</option>
                <option value="users">Users (HR)</option>
                <option value="briefcase">Briefcase (Sales)</option>
                <option value="wallet">Wallet (Finance)</option>
                <option value="boxes">Boxes (Operations)</option>
                <option value="headset">Headset (IT)</option>
                <option value="bar-chart">Chart (Analytics)</option>
              </select>
            </label>
          </div>

          <label>
            Application URL / Route
            <input
              type="text"
              required
              placeholder="e.g. https://hrms.company.com or /apps/hrms"
              value={form.app_url}
              onChange={(e) => setForm({ ...form, app_url: e.target.value })}
            />
          </label>

          <label>
            Description
            <textarea
              rows="3"
              placeholder="Short description of what this app does..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn" disabled={submitting}>
              {submitting ? 'Saving...' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
