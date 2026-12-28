import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Check, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  applyHrmsLeave,
  fetchHrmsEmployees,
  fetchHrmsLeaves,
  updateHrmsLeaveStatus,
} from '../services/api';

const LEAVE_TYPES = ['Casual', 'Sick', 'Earned', 'Work From Home'];

export default function HrmsPage() {
  const { user } = useAuth();
  const isReviewer = ['admin', 'manager'].includes(user?.role);

  const [tab, setTab] = useState('leaves');
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({
    leave_type: 'Casual',
    start_date: '',
    end_date: '',
    reason: '',
  });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadHrmsData = async () => {
    try {
      const [empRes, leaveRes] = await Promise.all([
        fetchHrmsEmployees(),
        fetchHrmsLeaves(),
      ]);
      setEmployees(empRes.employees || []);
      setLeaves(leaveRes.leaves || []);
    } catch {
      // Handled gracefully if backend/DB is not running
    }
  };

  useEffect(() => {
    loadHrmsData();
  }, []);

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await applyHrmsLeave(form);
      setForm({ leave_type: 'Casual', start_date: '', end_date: '', reason: '' });
      setNotice('Leave request submitted.');
      await loadHrmsData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReview = async (id, status) => {
    setError('');
    await updateHrmsLeaveStatus(id, status);
    setNotice(`Leave request ${status}.`);
    await loadHrmsData();
  };

  const pendingCount = leaves.filter((l) => l.status === 'pending').length;
  const approvedCount = leaves.filter((l) => l.status === 'approved').length;

  return (
    <div className="hrms-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        <span>Back to All Apps Hub</span>
      </Link>

      <div className="page-header">
        <div>
          <h2>HRMS & Leave Portal</h2>
          <p>Manage employee directory, leave applications, and team approvals.</p>
        </div>
      </div>

      <section className="stats-row">
        <div className="stat-card">
          <Users size={20} />
          <div>
            <span className="stat-value">{employees.length}</span>
            <span className="stat-label">Total Employees</span>
          </div>
        </div>
        <div className="stat-card">
          <CalendarCheck size={20} />
          <div>
            <span className="stat-value">{pendingCount}</span>
            <span className="stat-label">Pending Leaves</span>
          </div>
        </div>
        <div className="stat-card">
          <Check size={20} />
          <div>
            <span className="stat-value">{approvedCount}</span>
            <span className="stat-label">Approved Leaves</span>
          </div>
        </div>
      </section>

      <div className="category-tabs" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={tab === 'leaves' ? 'tab active' : 'tab'}
          onClick={() => setTab('leaves')}
        >
          Leave Requests
        </button>
        <button
          type="button"
          className={tab === 'employees' ? 'tab active' : 'tab'}
          onClick={() => setTab('employees')}
        >
          Employee Directory
        </button>
      </div>

      {notice && <div className="launch-banner">{notice}</div>}
      {error && <div className="form-error" style={{ marginBottom: 16 }}>{error}</div>}

      {tab === 'leaves' ? (
        <div className="hrms-grid">
          <section className="admin-card">
            <h3>Apply for Leave</h3>
            <form onSubmit={handleApplyLeave} className="modal-form">
              <label>
                Leave Type
                <select
                  value={form.leave_type}
                  onChange={(e) => setForm({ ...form, leave_type: e.target.value })}
                >
                  {LEAVE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-row">
                <label>
                  Start Date
                  <input
                    type="date"
                    required
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  />
                </label>
                <label>
                  End Date
                  <input
                    type="date"
                    required
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  />
                </label>
              </div>

              <label>
                Reason
                <textarea
                  rows="3"
                  placeholder="Optional reason for leave..."
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                />
              </label>

              <button type="submit" className="primary-btn">
                Submit Leave Request
              </button>
            </form>
          </section>

          <section className="admin-card">
            <h3>{isReviewer ? 'All Team Leave Requests' : 'My Leave Requests'}</h3>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>Dates</th>
                    <th>Status</th>
                    {isReviewer && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {leaves.length === 0 ? (
                    <tr>
                      <td colSpan={isReviewer ? 5 : 4} className="muted">
                        No leave requests found.
                      </td>
                    </tr>
                  ) : (
                    leaves.map((lv) => (
                      <tr key={lv.id}>
                        <td>
                          <strong>{lv.employee_name}</strong>
                          <div className="muted">{lv.department_name || 'General'}</div>
                        </td>
                        <td>{lv.leave_type}</td>
                        <td>
                          {String(lv.start_date).slice(0, 10)} → {String(lv.end_date).slice(0, 10)}
                          {lv.reason && <div className="muted">{lv.reason}</div>}
                        </td>
                        <td>
                          <span className={`status-badge leave-${lv.status}`}>
                            {lv.status}
                          </span>
                        </td>
                        {isReviewer && (
                          <td>
                            {lv.status === 'pending' ? (
                              <div className="action-pair">
                                <button
                                  type="button"
                                  className="approve-btn"
                                  title="Approve"
                                  onClick={() => handleReview(lv.id, 'approved')}
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="reject-btn"
                                  title="Reject"
                                  onClick={() => handleReview(lv.id, 'rejected')}
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              <span className="muted">Reviewed</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <section className="admin-card">
          <h3>Company Employee Directory</h3>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td><strong>{emp.full_name}</strong></td>
                    <td>{emp.email}</td>
                    <td>{emp.department_name || '—'}</td>
                    <td><span className="role-badge">{emp.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
