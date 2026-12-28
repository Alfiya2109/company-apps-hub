-- Seed Data for Company Apps Hub

INSERT INTO departments (name) VALUES
  ('Engineering'),
  ('Human Resources'),
  ('Finance'),
  ('Sales & Marketing'),
  ('Operations')
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (full_name, email, role, department_id) VALUES
  ('Admin User', 'admin@company.com', 'admin', 1),
  ('HR Manager', 'hr@company.com', 'manager', 2)
ON CONFLICT (email) DO NOTHING;

INSERT INTO applications (slug, name, description, category, app_url, icon_name, status) VALUES
  ('hrms-portal', 'HRMS & Payroll', 'Manage employee profiles, attendance, leave requests, and payroll.', 'HR', '/apps/hrms', 'users', 'active'),
  ('crm-suite', 'Sales CRM', 'Track leads, customer pipelines, deals, and support tickets.', 'Sales', '/apps/crm', 'briefcase', 'active'),
  ('finance-erp', 'Finance & Billing', 'Invoices, expense approvals, budgets, and financial reports.', 'Finance', '/apps/finance', 'wallet', 'active'),
  ('inventory-ops', 'Inventory & Supply', 'Warehouse stock levels, purchase orders, and vendor tracking.', 'Operations', '/apps/inventory', 'boxes', 'active'),
  ('it-helpdesk', 'IT Service Desk', 'Raise IT tickets, manage assets, and track system access.', 'IT', '/apps/helpdesk', 'headset', 'active'),
  ('analytics-bi', 'Company Analytics', 'Executive dashboards and cross-department KPI reporting.', 'Analytics', '/apps/analytics', 'bar-chart', 'maintenance')
ON CONFLICT (slug) DO NOTHING;
