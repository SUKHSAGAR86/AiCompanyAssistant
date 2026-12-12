-- ============================================================================
-- Script 04: Insert Sample Employees, Roles, and Users
-- Project: AI Company Assistant
-- Description: Seeds realistic employees, roles, and default user logins.
-- Safe to re-run (idempotent).
-- ============================================================================

USE [AICompanyDB];
GO

SET NOCOUNT ON;

-- 1. Seed Roles
DECLARE @RolesData TABLE ([RoleName] NVARCHAR(50), [Description] NVARCHAR(255));
INSERT INTO @RolesData VALUES
(N'Super Admin', N'Full enterprise-wide access across all departments and system settings'),
(N'Admin', N'Company-wide management access with restricted security overrides'),
(N'Department Manager', N'Managerial access to own department data, reports, and staff'),
(N'Employee', N'Standard access to own profile, assigned tasks, and public company data');

INSERT INTO [dbo].[Roles] ([RoleName], [Description])
SELECT r.[RoleName], r.[Description]
FROM @RolesData r
WHERE NOT EXISTS (SELECT 1 FROM [dbo].[Roles] existing WHERE existing.[RoleName] = r.[RoleName]);

-- 2. Seed Permissions
DECLARE @PermData TABLE ([PermissionKey] NVARCHAR(100), [Module] NVARCHAR(50), [Description] NVARCHAR(255));
INSERT INTO @PermData VALUES
(N'dashboard:view', N'Dashboard', N'View company summary dashboard metrics and charts'),
(N'employees:view', N'Employees', N'View employee directory and profiles'),
(N'employees:manage', N'Employees', N'Create, edit, or manage employee records'),
(N'sales:view_all', N'Sales', N'View all company sales, invoices, and revenue metrics'),
(N'sales:view_own', N'Sales', N'View only own sales and invoices'),
(N'purchase:view', N'Purchase', N'View company purchases and vendor invoices'),
(N'hr:view', N'HR', N'View HR joining reports, turnover, and employee records'),
(N'accounts:view', N'Accounts', N'View financial summaries, receivables, and payables'),
(N'operations:view', N'Operations', N'View operational activities and task statuses'),
(N'operations:manage', N'Operations', N'Create, assign, and update tasks'),
(N'reports:view', N'Reports', N'View analytical and trend reports'),
(N'assistant:use', N'AI Assistant', N'Access and query the AI Company Assistant');

INSERT INTO [dbo].[Permissions] ([PermissionKey], [Module], [Description])
SELECT p.[PermissionKey], p.[Module], p.[Description]
FROM @PermData p
WHERE NOT EXISTS (SELECT 1 FROM [dbo].[Permissions] existing WHERE existing.[PermissionKey] = p.[PermissionKey]);

-- Map Super Admin to all permissions
INSERT INTO [dbo].[RolePermissions] ([RoleID], [PermissionID])
SELECT r.[RoleID], p.[PermissionID]
FROM [dbo].[Roles] r
CROSS JOIN [dbo].[Permissions] p
WHERE r.[RoleName] = N'Super Admin'
AND NOT EXISTS (
    SELECT 1 FROM [dbo].[RolePermissions] rp 
    WHERE rp.[RoleID] = r.[RoleID] AND rp.[PermissionID] = p.[PermissionID]
);

-- Map Department Manager permissions
INSERT INTO [dbo].[RolePermissions] ([RoleID], [PermissionID])
SELECT r.[RoleID], p.[PermissionID]
FROM [dbo].[Roles] r
JOIN [dbo].[Permissions] p ON p.[PermissionKey] IN (
    'dashboard:view', 'employees:view', 'sales:view_all', 'purchase:view', 
    'hr:view', 'accounts:view', 'operations:view', 'operations:manage', 'reports:view', 'assistant:use'
)
WHERE r.[RoleName] = N'Department Manager'
AND NOT EXISTS (
    SELECT 1 FROM [dbo].[RolePermissions] rp 
    WHERE rp.[RoleID] = r.[RoleID] AND rp.[PermissionID] = p.[PermissionID]
);

-- Map Employee permissions
INSERT INTO [dbo].[RolePermissions] ([RoleID], [PermissionID])
SELECT r.[RoleID], p.[PermissionID]
FROM [dbo].[Roles] r
JOIN [dbo].[Permissions] p ON p.[PermissionKey] IN (
    'dashboard:view', 'employees:view', 'sales:view_own', 'operations:view', 'assistant:use'
)
WHERE r.[RoleName] = N'Employee'
AND NOT EXISTS (
    SELECT 1 FROM [dbo].[RolePermissions] rp 
    WHERE rp.[RoleID] = r.[RoleID] AND rp.[PermissionID] = p.[PermissionID]
);

-- 3. Seed Sample Employees across departments
DECLARE @IT_ID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'IT');
DECLARE @Sales_ID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'Sales');
DECLARE @Purchase_ID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'Purchase');
DECLARE @HR_ID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'HR');
DECLARE @Accounts_ID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'Accounts');
DECLARE @Ops_ID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'Operations');
DECLARE @Admin_ID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'Administration');

-- IT Employees
IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP1001')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP1001', N'Priya Patel', N'priya.patel@company.com', N'+91 98765 43210', @IT_ID, N'IT Manager & Tech Lead', '2021-03-15', 135000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP1002')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP1002', N'Amit Verma', N'amit.verma@company.com', N'+91 98765 43211', @IT_ID, N'Senior Software Engineer', '2022-06-01', 95000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP1003')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP1003', N'Kavita Joshi', N'kavita.joshi@company.com', N'+91 98765 43212', @IT_ID, N'Database Administrator', '2023-01-10', 88000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP1004')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP1004', N'Rohan Kulkarni', N'rohan.k@company.com', N'+91 98765 43213', @IT_ID, N'Cloud Infrastructure Specialist', '2024-02-15', 85000.00, 'Active');

-- Sales Employees (Featuring Ramesh Sharma!)
IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2001')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP2001', N'Vikram Singh', N'vikram.singh@company.com', N'+91 98765 43220', @Sales_ID, N'Sales Director', '2020-01-10', 145000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2002')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP2002', N'Ramesh Sharma', N'ramesh.sharma@company.com', N'+91 98765 43221', @Sales_ID, N'Senior Sales Executive', '2022-04-12', 78000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2003')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP2003', N'Sunita Menon', N'sunita.menon@company.com', N'+91 98765 43222', @Sales_ID, N'Enterprise Sales Specialist', '2023-03-01', 75000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2004')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP2004', N'Rajesh Kumar', N'rajesh.kumar@company.com', N'+91 98765 43223', @Sales_ID, N'Area Sales Executive', '2023-08-20', 65000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2005')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP2005', N'Neha Nair', N'neha.nair@company.com', N'+91 98765 43224', @Sales_ID, N'Client Relationship Manager', '2024-05-10', 70000.00, 'Active');

-- Purchase Employees
IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP3001')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP3001', N'Suresh Verma', N'suresh.verma@company.com', N'+91 98765 43230', @Purchase_ID, N'Head of Procurement', '2020-07-01', 125000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP3002')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP3002', N'Manoj Tiwari', N'manoj.tiwari@company.com', N'+91 98765 43231', @Purchase_ID, N'Senior Procurement Specialist', '2022-09-15', 72000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP3003')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP3003', N'Ananya Sen', N'ananya.sen@company.com', N'+91 98765 43232', @Purchase_ID, N'Vendor Sourcing Officer', '2023-11-01', 62000.00, 'Active');

-- HR Employees
IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP4001')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP4001', N'Anita Roy', N'anita.roy@company.com', N'+91 98765 43240', @HR_ID, N'HR Director', '2019-11-15', 130000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP4002')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP4002', N'Pooja Hegde', N'pooja.hegde@company.com', N'+91 98765 43241', @HR_ID, N'Talent Acquisition Lead', '2022-02-14', 74000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP4003')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP4003', N'Sanjay Rao', N'sanjay.rao@company.com', N'+91 98765 43242', @HR_ID, N'HR Operations & Payroll Specialist', '2024-03-01', 65000.00, 'Active');

-- Accounts Employees
IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP5001')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP5001', N'Deepa Gupta', N'deepa.gupta@company.com', N'+91 98765 43250', @Accounts_ID, N'Chief Financial Controller', '2018-09-01', 150000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP5002')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP5002', N'Rahul Saxena', N'rahul.saxena@company.com', N'+91 98765 43251', @Accounts_ID, N'Senior Accountant', '2021-08-10', 80000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP5003')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP5003', N'Meera Krishnan', N'meera.k@company.com', N'+91 98765 43252', @Accounts_ID, N'Tax & Compliance Officer', '2023-04-05', 72000.00, 'Active');

-- Operations Employees
IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP6001')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP6001', N'Arjun Mehta', N'arjun.mehta@company.com', N'+91 98765 43260', @Ops_ID, N'Operations Director', '2020-04-01', 138000.00, 'Active');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP6002')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP6002', N'Karan Bhatia', N'karan.bhatia@company.com', N'+91 98765 43261', @Ops_ID, N'Supply Chain Logistics Lead', '2022-10-18', 75000.00, 'Active');

-- Administration
IF NOT EXISTS (SELECT 1 FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP7001')
    INSERT INTO [dbo].[Employees] ([EmployeeCode], [EmployeeName], [Email], [Phone], [DepartmentID], [Designation], [JoiningDate], [Salary], [EmployeeStatus])
    VALUES ('EMP7001', N'Sunil Kapoor', N'sunil.kapoor@company.com', N'+91 98765 43270', @Admin_ID, N'Head of Administration & Facilities', '2019-02-10', 110000.00, 'Active');

-- Update Managers in Departments table
UPDATE [dbo].[Departments] SET [ManagerEmployeeID] = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP1001') WHERE DepartmentName = N'IT';
UPDATE [dbo].[Departments] SET [ManagerEmployeeID] = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2001') WHERE DepartmentName = N'Sales';
UPDATE [dbo].[Departments] SET [ManagerEmployeeID] = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP3001') WHERE DepartmentName = N'Purchase';
UPDATE [dbo].[Departments] SET [ManagerEmployeeID] = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP4001') WHERE DepartmentName = N'HR';
UPDATE [dbo].[Departments] SET [ManagerEmployeeID] = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP5001') WHERE DepartmentName = N'Accounts';
UPDATE [dbo].[Departments] SET [ManagerEmployeeID] = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP6001') WHERE DepartmentName = N'Operations';
UPDATE [dbo].[Departments] SET [ManagerEmployeeID] = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP7001') WHERE DepartmentName = N'Administration';

-- 4. Seed User Accounts with bcrypt hashes
-- Default passwords:
-- 'admin' -> Admin@123 (hash: $2a$10$wT64nU6v.Ww586vY9EaUquz8.Q5kP/VfL7H9gY6ZlWb7E9U1Tq9sK or freshly generated in Node)
-- We will store standardized bcrypt hash for testing: '$2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1qv0VqG1jX6.Jb7V7fB3R3vOq11k6S' (matches Password@123)
-- In seed script or Node setup, we provide exact verified hashes.
DECLARE @DefaultHash NVARCHAR(255) = N'$2b$10$EPnRZrT5KjGfZz9uTzJ3UOi6PZfH08Lw6fR6vJ2B1r8UjA3FqK3O6'; -- Will be verified / created by backend setup

-- Insert Super Admin
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE Username = 'admin')
BEGIN
    INSERT INTO [dbo].[Users] ([Username], [PasswordHash], [UserRole], [IsActive])
    VALUES ('admin', @DefaultHash, 'Super Admin', 1);
END

-- Insert Ramesh (Sales Employee)
DECLARE @RameshEmpID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2002');
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE Username = 'ramesh.sales')
BEGIN
    INSERT INTO [dbo].[Users] ([EmployeeID], [Username], [PasswordHash], [UserRole], [DepartmentID], [IsActive])
    VALUES (@RameshEmpID, 'ramesh.sales', @DefaultHash, 'Employee', @Sales_ID, 1);
END

-- Insert Vikram (Sales Manager)
DECLARE @VikramEmpID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2001');
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE Username = 'vikram.manager')
BEGIN
    INSERT INTO [dbo].[Users] ([EmployeeID], [Username], [PasswordHash], [UserRole], [DepartmentID], [IsActive])
    VALUES (@VikramEmpID, 'vikram.manager', @DefaultHash, 'Department Manager', @Sales_ID, 1);
END

-- Insert Anita (HR Manager)
DECLARE @AnitaEmpID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP4001');
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE Username = 'anita.hr')
BEGIN
    INSERT INTO [dbo].[Users] ([EmployeeID], [Username], [PasswordHash], [UserRole], [DepartmentID], [IsActive])
    VALUES (@AnitaEmpID, 'anita.hr', @DefaultHash, 'Department Manager', @HR_ID, 1);
END

-- Insert Deepa (Accounts Manager)
DECLARE @DeepaEmpID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP5001');
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE Username = 'deepa.accounts')
BEGIN
    INSERT INTO [dbo].[Users] ([EmployeeID], [Username], [PasswordHash], [UserRole], [DepartmentID], [IsActive])
    VALUES (@DeepaEmpID, 'deepa.accounts', @DefaultHash, 'Department Manager', @Accounts_ID, 1);
END

PRINT 'Sample employees, roles and users seeded successfully.';
GO
