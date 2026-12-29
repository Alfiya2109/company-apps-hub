import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  Check,
  Clock,
  DollarSign,
  LogIn,
  LogOut,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  applyHrmsLeave,
  clockInToday,
  clockOutToday,
  fetchAttendance,
  fetchHrmsEmployees,
  fetchHrmsLeaves,
  fetchPayroll,
  generatePayrollForMonth,
  updateAttendanceHours,
  updateEmployeeSalary,
  updateHrmsLeaveStatus,
} from '../services/api';

const LEAVE_TYPES = ['Casual', 'Sick', 'Earned', 'Work From Home'];

const formatTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';

const formatCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function HrmsPage() {
  const { user } = useAuth();
  const isReviewer = ['admin', 'manager'].includes(user?.role);

  const [tab, setTab] = useState('attendance');
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [payMonth, setPayMonth] = useState(new Date().toISOString().slice(0, 7));
  const [payroll, setPayroll] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [editingSalary, setEditingSalary] = useState(null);

  const [form, setForm] = useState({
    leave_type: 'Casual',
    start_date: '',
    end_date: '',
    reason: '',
  });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadHrmsData = async (month = payMonth) => {
    try {
      const [empRes, leaveRes, attRes, payRes] = await Promise.all([
        fetchHrmsEmployees(),
        fetchHrmsLeaves(),
        fetchAttendance(),
        fetchPayroll(month),
      ]);
      setEmployees(empRes.employees || []);
      setLeaves(leaveRes.leaves || []);
      setAttendance(attRes.attendance || []);
      setPayroll(payRes.payroll || []);
      setSalaries(payRes.salaries || []);
    } catch {
      // Handled gracefully
    }
  };

  useEffect(() => {
    loadHrmsData(payMonth);
  }, [payMonth]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const myTodayLog = attendance.find(
    (a) => a.user_id === user?.id && String(a.work_date).slice(0, 10) === todayStr
  );

  const handleClockIn = async () => {
    setError('');
    setNotice('');
    try {
      await clockInToday();
      setNotice('Clocked in! Remember: minimum 8 hours required to be marked Present.');
      await loadHrmsData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleClockOut = async () => {
    setError('');
    setNotice('');
    try {
      const res = await clockOutToday();
      const att = res.attendance;
      setNotice(
        `Clocked out! Total worked: ${att.total_hours} hrs → Status: ${att.status.toUpperCase()}`
      );
      await loadHrmsData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditHours = async (record) => {
    const input = window.prompt(
      `Enter worked hours for ${record.employee_name} (${String(record.work_date).slice(0, 10)}). < 8 hrs auto-marks Absent:`,
      String(record.total_hours || 8)
    );
    if (input === null) return;
    const hours = Number(input);
    if (Number.isNaN(hours) || hours < 0 || hours > 24) {
      setError('Please enter a valid number between 0 and 24.');
      return;
    }
    setError('');
    await updateAttendanceHours(record.id, hours);
    setNotice(`Attendance updated (${hours} hrs). Status auto-calculated!`);
    await loadHrmsData();
  };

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

  const handleGeneratePayroll = async () => {
    setError('');
    setNotice('');
    try {
      const res = await generatePayrollForMonth(payMonth);
      setNotice(`Generated payroll & bonus automation for ${res.count} employees (${payMonth}).`);
      await loadHrmsData(payMonth);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSalary = async (e) => {
    e.preventDefault();
    if (!editingSalary) return;
    setError('');
    await updateEmployeeSalary(editingSalary.user_id, {
      base_salary: Number(editingSalary.base_salary),
      attendance_bonus: Number(editingSalary.attendance_bonus),
      min_daily_hours: Number(editingSalary.min_daily_hours),
    });
    setNotice(`Salary & bonus rule updated for ${editingSalary.full_name}.`);
    setEditingSalary(null);
    await loadHrmsData(payMonth);
  };

  const presentCount = attendance.filter((a) => a.status === 'present').length;
  const absentCount = attendance.filter((a) => a.status === 'absent').length;
  const pendingLeaves = leaves.filter((l) => l.status === 'pending').length;

  return (
    <div className="hrms-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        <span>Back to All Apps Hub</span>
      </Link>

      <div className="page-header">
        <div>
          <h2>HRMS, Attendance & Payroll</h2>
          <p>
            Track daily login/logout hours (auto-absent if &lt; 8 hrs), leaves, salary &amp; bonus automation.
          </p>
        </div>
      </div>

      <section className="stats-row">
        <div className="stat-card">
          <Users size={20} />
          <div>
            <span className="stat-value">{employees.length}</span>
            <span className="stat-label">Employees</span>
          </div>
        </div>
        <div className="stat-card">
          <Clock size={20} />
          <div>
            <span className="stat-value">{presentCount}</span>
            <span className="stat-label">Present Logs</span>
          </div>
        </div>
        <div className="stat-card">
          <X size={20} />
          <div>
            <span className="stat-value">{absentCount}</span>
            <span className="stat-label">Auto-Absent (&lt;8h)</span>
          </div>
        </div>
        <div className="stat-card">
          <CalendarCheck size={20} />
          <div>
            <span className="stat-value">{pendingLeaves}</span>
            <span className="stat-label">Pending Leaves</span>
          </div>
        </div>
      </section>

      <div className="category-tabs" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={tab === 'attendance' ? 'tab active' : 'tab'}
          onClick={() => setTab('attendance')}
        >
          Attendance (Login/Logout)
        </button>
        <button
          type="button"
          className={tab === 'leaves' ? 'tab active' : 'tab'}
          onClick={() => setTab('leaves')}
        >
          Leave Requests
        </button>
        <button
          type="button"
          className={tab === 'payroll' ? 'tab active' : 'tab'}
          onClick={() => setTab('payroll')}
        >
          Salary &amp; Bonus Automation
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

      {tab === 'attendance' && (
        <div className="admin-page">
          <section className="attendance-hero">
            <div>
              <h3>Today&apos;s Attendance ({todayStr})</h3>
              <p>
                Rule: Minimum <strong>8.00 hrs</strong> required per day. Less than 8 hrs on logout automatically marks <strong>Absent</strong>.
              </p>
              {myTodayLog && (
                <div className="today-meta">
                  <span>Login: <strong>{formatTime(myTodayLog.clock_in)}</strong></span>
                  <span>Logout: <strong>{formatTime(myTodayLog.clock_out)}</strong></span>
                  <span>Hours: <strong>{myTodayLog.total_hours || 0} hrs</strong></span>
                  <span className={`status-badge att-${myTodayLog.status}`}>
                    {myTodayLog.status}
                  </span>
                </div>
              )}
            </div>

            <div className="clock-actions">
              <button
                type="button"
                className="primary-btn"
                disabled={Boolean(myTodayLog)}
                onClick={handleClockIn}
              >
                <LogIn size={16} />
                <span>{myTodayLog ? 'Clocked In' : 'Clock In (Login)'}</span>
              </button>

              <button
                type="button"
                className="secondary-btn clock-out-btn"
                disabled={!myTodayLog || Boolean(myTodayLog.clock_out)}
                onClick={handleClockOut}
              >
                <LogOut size={16} />
                <span>{myTodayLog?.clock_out ? 'Clocked Out' : 'Clock Out (Logout)'}</span>
              </button>
            </div>
          </section>

          <section className="admin-card">
            <h3>Attendance Logs</h3>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>Login</th>
                    <th>Logout</th>
                    <th>Hours</th>
                    <th>Status</th>
                    <th>Remarks</th>
                    {isReviewer && <th>Update</th>}
                  </tr>
                </thead>
                <tbody>
                  {attendance.length === 0 ? (
                    <tr>
                      <td colSpan={isReviewer ? 8 : 7} className="muted">
                        No attendance logs recorded yet.
                      </td>
                    </tr>
                  ) : (
                    attendance.map((rec) => (
                      <tr key={rec.id}>
                        <td><strong>{rec.employee_name}</strong></td>
                        <td>{String(rec.work_date).slice(0, 10)}</td>
                        <td>{formatTime(rec.clock_in)}</td>
                        <td>{formatTime(rec.clock_out)}</td>
                        <td><strong>{rec.total_hours || 0} hrs</strong></td>
                        <td>
                          <span className={`status-badge att-${rec.status}`}>
                            {rec.status}
                          </span>
                        </td>
                        <td className="muted">{rec.remarks || '—'}</td>
                        {isReviewer && (
                          <td>
                            <button
                              type="button"
                              className="secondary-btn"
                              style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                              onClick={() => handleEditHours(rec)}
                            >
                              Edit Hrs
                            </button>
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
      )}

      {tab === 'leaves' && (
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
      )}

      {tab === 'payroll' && (
        <div className="admin-page">
          <section className="admin-card">
            <div className="page-header" style={{ marginBottom: 14 }}>
              <div>
                <h3>
                  <DollarSign size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Monthly Payroll &amp; Bonus Automation ({payMonth})
                </h3>
                <p>
                  Auto-deducts absent days (Base ÷ 22 days) &amp; awards Attendance Bonus automatically when Absent Days = 0.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input
                  type="month"
                  value={payMonth}
                  onChange={(e) => setPayMonth(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #cbd5e1' }}
                />
                {isReviewer && (
                  <button type="button" className="primary-btn" onClick={handleGeneratePayroll}>
                    <Award size={16} />
                    <span>Run Payroll &amp; Bonus</span>
                  </button>
                )}
              </div>
            </div>

            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Base Salary</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Deduction</th>
                    <th>Auto Bonus</th>
                    <th>Net Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {payroll.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="muted">
                        No payroll generated for {payMonth} yet. {isReviewer ? 'Click "Run Payroll & Bonus" above.' : ''}
                      </td>
                    </tr>
                  ) : (
                    payroll.map((pr) => (
                      <tr key={pr.id}>
                        <td>
                          <strong>{pr.employee_name}</strong>
                          <div className="muted">{pr.bonus_reason}</div>
                        </td>
                        <td>{formatCurrency(pr.base_salary)}</td>
                        <td>{pr.present_days}</td>
                        <td>{pr.absent_days}</td>
                        <td style={{ color: '#b91c1c' }}>-{formatCurrency(pr.deduction_amount)}</td>
                        <td style={{ color: '#047857', fontWeight: 600 }}>+{formatCurrency(pr.bonus_amount)}</td>
                        <td><strong>{formatCurrency(pr.net_salary)}</strong></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {isReviewer && (
            <section className="admin-card">
              <h3>Employee Salary &amp; Bonus Configuration</h3>
              {editingSalary && (
                <form onSubmit={handleSaveSalary} className="grant-form" style={{ marginBottom: 16 }}>
                  <strong style={{ alignSelf: 'center' }}>{editingSalary.full_name}:</strong>
                  <input
                    type="number"
                    placeholder="Base Salary"
                    value={editingSalary.base_salary}
                    onChange={(e) => setEditingSalary({ ...editingSalary, base_salary: e.target.value })}
                    style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', width: 130 }}
                  />
                  <input
                    type="number"
                    placeholder="Attendance Bonus"
                    value={editingSalary.attendance_bonus}
                    onChange={(e) => setEditingSalary({ ...editingSalary, attendance_bonus: e.target.value })}
                    style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', width: 130 }}
                  />
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Min Hours"
                    value={editingSalary.min_daily_hours}
                    onChange={(e) => setEditingSalary({ ...editingSalary, min_daily_hours: e.target.value })}
                    style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', width: 90 }}
                  />
                  <button type="submit" className="primary-btn">Save Rule</button>
                  <button type="button" className="secondary-btn" onClick={() => setEditingSalary(null)}>Cancel</button>
                </form>
              )}

              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Base Salary</th>
                      <th>Attendance Bonus</th>
                      <th>Min Daily Hours</th>
                      <th>Edit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salaries.map((s) => (
                      <tr key={s.user_id}>
                        <td><strong>{s.full_name}</strong> ({s.role})</td>
                        <td>{formatCurrency(s.base_salary)}</td>
                        <td>{formatCurrency(s.attendance_bonus)}</td>
                        <td>{s.min_daily_hours} hrs</td>
                        <td>
                          <button
                            type="button"
                            className="secondary-btn"
                            style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                            onClick={() => setEditingSalary(s)}
                          >
                            Configure
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {tab === 'employees' && (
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
