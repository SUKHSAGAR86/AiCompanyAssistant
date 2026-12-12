-- ============================================================================
-- Script 03: Insert Departments
-- Project: AI Company Assistant
-- Description: Seeds initial company departments idempotently.
-- ============================================================================

USE [AICompanyDB];
GO

SET NOCOUNT ON;

DECLARE @DeptData TABLE (
    [DepartmentName] NVARCHAR(100),
    [Description] NVARCHAR(500)
);

INSERT INTO @DeptData ([DepartmentName], [Description]) VALUES
(N'IT', N'Information Technology, Software Development, Infrastructure & Support'),
(N'Sales', N'Domestic & International Sales, Business Development, Client Acquisition'),
(N'Purchase', N'Procurement, Vendor Management, Sourcing & Material Acquisition'),
(N'HR', N'Human Resources, Talent Acquisition, Employee Relations, Payroll'),
(N'Accounts', N'Finance, Accounting, Invoicing, Tax, Financial Reporting'),
(N'Operations', N'Supply Chain, Logistics, Daily Facility & Warehouse Operations'),
(N'Administration', N'Corporate Administration, Office Facilities, Legal & Executive Services');

INSERT INTO [dbo].[Departments] ([DepartmentName], [Description], [IsActive])
SELECT d.[DepartmentName], d.[Description], 1
FROM @DeptData d
WHERE NOT EXISTS (
    SELECT 1 FROM [dbo].[Departments] existing 
    WHERE existing.[DepartmentName] = d.[DepartmentName]
);

PRINT 'Departments seeded successfully.';
GO
