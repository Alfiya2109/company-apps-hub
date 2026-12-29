-- Seed Data for Company Apps Hub
-- Default demo password for all seeded users: Password@123

INSERT INTO departments (name) VALUES
  ('Engineering'),
  ('Human Resources'),
  ('Finance'),
  ('Sales & Marketing'),
  ('Operations')
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (full_name, email, password_hash, role, department_id) VALUES
  ('Admin User', 'admin@company.com', '$2b$10$8pJFskM6IG2sp379MHcr4.NE4xlPp9hOCyOMGyrzr1n7wLVgH4Fpa', 'admin', 1),
  ('HR Manager', 'hr@company.com', '$2b$10$8pJFskM6IG2sp379MHcr4.NE4xlPp9hOCyOMGyrzr1n7wLVgH4Fpa', 'manager', 2),
  ('Demo Employee', 'emp@company.com', '$2b$10$8pJFskM6IG2sp379MHcr4.NE4xlPp9hOCyOMGyrzr1n7wLVgH4Fpa', 'employee', 1)
ON CONFLICT (email) DO NOTHING;

INSERT INTO applications (slug, name, description, category, app_url, icon_name, status) VALUES
  ('hrms-portal', 'HRMS & Payroll', 'Manage employee profiles, attendance, leave requests, and payroll.', 'HR', '/apps/hrms', 'users', 'active'),
  ('crm-suite', 'Sales CRM', 'Track leads, customer pipelines, deals, and support tickets.', 'Sales', '/apps/crm', 'briefcase', 'active'),
  ('finance-erp', 'Finance & Billing', 'Invoices, expense approvals, budgets, and financial reports.', 'Finance', '/apps/finance', 'wallet', 'active'),
  ('inventory-ops', 'Inventory & Supply', 'Warehouse stock levels, purchase orders, and vendor tracking.', 'Operations', '/apps/inventory', 'boxes', 'active'),
  ('it-helpdesk', 'IT Service Desk', 'Raise IT tickets, manage assets, and track system access.', 'IT', '/apps/helpdesk', 'headset', 'active'),
  ('analytics-bi', 'Company Analytics', 'Executive dashboards and cross-department KPI reporting.', 'Analytics', '/apps/analytics', 'bar-chart', 'maintenance')
ON CONFLICT (slug) DO NOTHING;

-- Grant sample access for HR Manager & Demo Employee
INSERT INTO user_app_access (user_id, application_id, access_level)
SELECT u.id, a.id, 'editor'
FROM users u, applications a
WHERE u.email = 'hr@company.com' AND a.slug IN ('hrms-portal', 'it-helpdesk', 'analytics-bi')
ON CONFLICT (user_id, application_id) DO NOTHING;

INSERT INTO user_app_access (user_id, application_id, access_level)
SELECT u.id, a.id, 'viewer'
FROM users u, applications a
WHERE u.email = 'emp@company.com' AND a.slug IN ('hrms-portal', 'it-helpdesk')
ON CONFLICT (user_id, application_id) DO NOTHING;

-- Sample Leave Requests
INSERT INTO leave_requests (user_id, leave_type, start_date, end_date, reason, status)
SELECT id, 'Casual', CURRENT_DATE + INTERVAL '2 days', CURRENT_DATE + INTERVAL '3 days', 'Family function', 'pending'
FROM users WHERE email = 'emp@company.com'
ON CONFLICT DO NOTHING;

-- Sample Salary Structures
INSERT INTO salary_structures (user_id, base_salary, attendance_bonus, min_daily_hours)
SELECT id,
  CASE role
    WHEN 'admin' THEN 80000.00
    WHEN 'manager' THEN 60000.00
    ELSE 35000.00
  END,
  CASE role
    WHEN 'admin' THEN 8000.00
    WHEN 'manager' THEN 6000.00
    ELSE 3500.00
  END,
  8.00
FROM users
ON CONFLICT (user_id) DO NOTHING;

-- Sample Attendance Logs (demonstrating >= 8 hrs present vs < 8 hrs absent)
INSERT INTO attendance_logs (user_id, work_date, clock_in, clock_out, total_hours, status, remarks)
SELECT id, CURRENT_DATE - INTERVAL '2 days',
       (CURRENT_DATE - INTERVAL '2 days') + TIME '09:00:00',
       (CURRENT_DATE - INTERVAL '2 days') + TIME '17:30:00',
       8.50, 'present', 'Completed 8.50 hrs (>= 8 hrs)'
FROM users WHERE email = 'emp@company.com'
ON CONFLICT (user_id, work_date) DO NOTHING;

INSERT INTO attendance_logs (user_id, work_date, clock_in, clock_out, total_hours, status, remarks)
SELECT id, CURRENT_DATE - INTERVAL '1 day',
       (CURRENT_DATE - INTERVAL '1 day') + TIME '10:00:00',
       (CURRENT_DATE - INTERVAL '1 day') + TIME '16:30:00',
       6.50, 'absent', 'Auto-marked Absent: worked 6.50 hrs (< 8 hrs required)'
FROM users WHERE email = 'emp@company.com'
ON CONFLICT (user_id, work_date) DO NOTHING;
