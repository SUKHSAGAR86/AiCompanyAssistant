-- ============================================================================
-- Script 06: Create Indexes
-- Project: AI Company Assistant
-- Description: High-performance indexes for fast lookups and reporting.
-- Safe to re-run (idempotent).
-- ============================================================================

USE [AICompanyDB];
GO

-- Indexes on Employees
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Employees_DepartmentID' AND object_id = OBJECT_ID(N'[dbo].[Employees]'))
    CREATE NONCLUSTERED INDEX [IX_Employees_DepartmentID] ON [dbo].[Employees] ([DepartmentID]) INCLUDE ([EmployeeName], [Designation], [EmployeeStatus]);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Employees_Status' AND object_id = OBJECT_ID(N'[dbo].[Employees]'))
    CREATE NONCLUSTERED INDEX [IX_Employees_Status] ON [dbo].[Employees] ([EmployeeStatus]);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Employees_JoiningDate' AND object_id = OBJECT_ID(N'[dbo].[Employees]'))
    CREATE NONCLUSTERED INDEX [IX_Employees_JoiningDate] ON [dbo].[Employees] ([JoiningDate]);

-- Indexes on Sales
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Sales_Employee_Date' AND object_id = OBJECT_ID(N'[dbo].[Sales]'))
    CREATE NONCLUSTERED INDEX [IX_Sales_Employee_Date] ON [dbo].[Sales] ([EmployeeID], [SaleDate]) INCLUDE ([TotalAmount], [SaleStatus]);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Sales_SaleDate' AND object_id = OBJECT_ID(N'[dbo].[Sales]'))
    CREATE NONCLUSTERED INDEX [IX_Sales_SaleDate] ON [dbo].[Sales] ([SaleDate]) INCLUDE ([TotalAmount], [SaleStatus]);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Sales_CustomerID' AND object_id = OBJECT_ID(N'[dbo].[Sales]'))
    CREATE NONCLUSTERED INDEX [IX_Sales_CustomerID] ON [dbo].[Sales] ([CustomerID]);

-- Indexes on SaleItems
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_SaleItems_SaleID' AND object_id = OBJECT_ID(N'[dbo].[SaleItems]'))
    CREATE NONCLUSTERED INDEX [IX_SaleItems_SaleID] ON [dbo].[SaleItems] ([SaleID]) INCLUDE ([ProductID], [Quantity], [LineTotal]);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_SaleItems_ProductID' AND object_id = OBJECT_ID(N'[dbo].[SaleItems]'))
    CREATE NONCLUSTERED INDEX [IX_SaleItems_ProductID] ON [dbo].[SaleItems] ([ProductID]);

-- Indexes on Purchase
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Purchase_Date' AND object_id = OBJECT_ID(N'[dbo].[Purchase]'))
    CREATE NONCLUSTERED INDEX [IX_Purchase_Date] ON [dbo].[Purchase] ([PurchaseDate]) INCLUDE ([TotalAmount], [PurchaseStatus]);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Purchase_VendorID' AND object_id = OBJECT_ID(N'[dbo].[Purchase]'))
    CREATE NONCLUSTERED INDEX [IX_Purchase_VendorID] ON [dbo].[Purchase] ([VendorID]);

-- Indexes on PurchaseItems
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_PurchaseItems_PurchaseID' AND object_id = OBJECT_ID(N'[dbo].[PurchaseItems]'))
    CREATE NONCLUSTERED INDEX [IX_PurchaseItems_PurchaseID] ON [dbo].[PurchaseItems] ([PurchaseID]) INCLUDE ([ProductID], [Quantity], [LineTotal]);

-- Indexes on Tasks
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Tasks_Dept_Status' AND object_id = OBJECT_ID(N'[dbo].[Tasks]'))
    CREATE NONCLUSTERED INDEX [IX_Tasks_Dept_Status] ON [dbo].[Tasks] ([DepartmentID], [Status]);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Tasks_AssignedTo' AND object_id = OBJECT_ID(N'[dbo].[Tasks]'))
    CREATE NONCLUSTERED INDEX [IX_Tasks_AssignedTo] ON [dbo].[Tasks] ([AssignedToEmployeeID]);

-- Indexes on AIMessages
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_AIMessages_ConversationID' AND object_id = OBJECT_ID(N'[dbo].[AIMessageHistory]'))
    CREATE NONCLUSTERED INDEX [IX_AIMessages_ConversationID] ON [dbo].[AIMessageHistory] ([ConversationID], [CreatedAt]);

PRINT 'All indexes created successfully.';
GO
