-- ============================================================================
-- Script 02: Create Tables
-- Project: AI Company Assistant
-- Description: Creates all normalized tables with constraints, keys and defaults.
-- Safe to re-run (idempotent).
-- ============================================================================

USE [AICompanyDB];
GO

-- 1. Departments Table
IF OBJECT_ID(N'[dbo].[Departments]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Departments] (
        [DepartmentID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [DepartmentName] NVARCHAR(100) NOT NULL UNIQUE,
        [Description] NVARCHAR(500) NULL,
        [ManagerEmployeeID] INT NULL,
        [IsActive] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Table [Departments] created.';
END
GO

-- 2. Employees Table
IF OBJECT_ID(N'[dbo].[Employees]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Employees] (
        [EmployeeID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [EmployeeCode] NVARCHAR(50) NOT NULL UNIQUE,
        [EmployeeName] NVARCHAR(150) NOT NULL,
        [Email] NVARCHAR(150) NOT NULL UNIQUE,
        [Phone] NVARCHAR(50) NULL,
        [DepartmentID] INT NOT NULL,
        [Designation] NVARCHAR(100) NOT NULL,
        [JoiningDate] DATE NOT NULL,
        [Salary] DECIMAL(18,2) NULL,
        [EmployeeStatus] NVARCHAR(50) NOT NULL DEFAULT 'Active', -- Active, Inactive, On Leave, Resigned
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_Employees_Departments] FOREIGN KEY ([DepartmentID]) 
            REFERENCES [dbo].[Departments] ([DepartmentID])
    );
    PRINT 'Table [Employees] created.';
END
GO

-- Add circular FK for Department Manager if not exists
IF NOT EXISTS (
    SELECT * FROM sys.foreign_keys 
    WHERE object_id = OBJECT_ID(N'[dbo].[FK_Departments_ManagerEmployee]')
)
BEGIN
    ALTER TABLE [dbo].[Departments]
    ADD CONSTRAINT [FK_Departments_ManagerEmployee] FOREIGN KEY ([ManagerEmployeeID])
        REFERENCES [dbo].[Employees] ([EmployeeID]);
    PRINT 'Foreign key [FK_Departments_ManagerEmployee] added.';
END
GO

-- 3. Customers Table
IF OBJECT_ID(N'[dbo].[Customers]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Customers] (
        [CustomerID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [CustomerName] NVARCHAR(200) NOT NULL,
        [Email] NVARCHAR(150) NULL,
        [Phone] NVARCHAR(50) NULL,
        [Address] NVARCHAR(500) NULL,
        [City] NVARCHAR(100) NULL,
        [State] NVARCHAR(100) NULL,
        [IsActive] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Table [Customers] created.';
END
GO

-- 4. Vendors Table
IF OBJECT_ID(N'[dbo].[Vendors]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Vendors] (
        [VendorID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [VendorName] NVARCHAR(200) NOT NULL,
        [ContactPerson] NVARCHAR(150) NULL,
        [Email] NVARCHAR(150) NULL,
        [Phone] NVARCHAR(50) NULL,
        [Address] NVARCHAR(500) NULL,
        [City] NVARCHAR(100) NULL,
        [IsActive] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Table [Vendors] created.';
END
GO

-- 5. Products Table
IF OBJECT_ID(N'[dbo].[Products]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Products] (
        [ProductID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [ProductCode] NVARCHAR(50) NOT NULL UNIQUE,
        [ProductName] NVARCHAR(200) NOT NULL,
        [Category] NVARCHAR(100) NULL,
        [UnitPrice] DECIMAL(18,2) NOT NULL,
        [StockQuantity] INT NOT NULL DEFAULT 0,
        [IsActive] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Table [Products] created.';
END
GO

-- 6. Sales Table
IF OBJECT_ID(N'[dbo].[Sales]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Sales] (
        [SaleID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [InvoiceNumber] NVARCHAR(50) NOT NULL UNIQUE,
        [EmployeeID] INT NOT NULL,
        [CustomerID] INT NOT NULL,
        [SaleDate] DATE NOT NULL,
        [SubTotal] DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        [TaxAmount] DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        [DiscountAmount] DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        [TotalAmount] DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        [SaleStatus] NVARCHAR(50) NOT NULL DEFAULT 'Completed', -- Completed, Pending, Cancelled
        [PaymentStatus] NVARCHAR(50) NOT NULL DEFAULT 'Paid',   -- Paid, Pending, Partially Paid
        [Notes] NVARCHAR(500) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_Sales_Employees] FOREIGN KEY ([EmployeeID]) 
            REFERENCES [dbo].[Employees] ([EmployeeID]),
        CONSTRAINT [FK_Sales_Customers] FOREIGN KEY ([CustomerID]) 
            REFERENCES [dbo].[Customers] ([CustomerID])
    );
    PRINT 'Table [Sales] created.';
END
GO

-- 7. SaleItems Table
IF OBJECT_ID(N'[dbo].[SaleItems]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[SaleItems] (
        [SaleItemID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [SaleID] INT NOT NULL,
        [ProductID] INT NOT NULL,
        [Quantity] INT NOT NULL,
        [UnitPrice] DECIMAL(18,2) NOT NULL,
        [LineTotal] DECIMAL(18,2) NOT NULL,
        CONSTRAINT [FK_SaleItems_Sales] FOREIGN KEY ([SaleID]) 
            REFERENCES [dbo].[Sales] ([SaleID]) ON DELETE CASCADE,
        CONSTRAINT [FK_SaleItems_Products] FOREIGN KEY ([ProductID]) 
            REFERENCES [dbo].[Products] ([ProductID])
    );
    PRINT 'Table [SaleItems] created.';
END
GO

-- 8. Purchase Table
IF OBJECT_ID(N'[dbo].[Purchase]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Purchase] (
        [PurchaseID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [InvoiceNumber] NVARCHAR(50) NOT NULL UNIQUE,
        [EmployeeID] INT NOT NULL,
        [VendorID] INT NOT NULL,
        [PurchaseDate] DATE NOT NULL,
        [SubTotal] DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        [TaxAmount] DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        [TotalAmount] DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        [PurchaseStatus] NVARCHAR(50) NOT NULL DEFAULT 'Completed', -- Completed, Pending, Approved
        [PaymentStatus] NVARCHAR(50) NOT NULL DEFAULT 'Paid',      -- Paid, Pending, Partially Paid
        [Notes] NVARCHAR(500) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_Purchase_Employees] FOREIGN KEY ([EmployeeID]) 
            REFERENCES [dbo].[Employees] ([EmployeeID]),
        CONSTRAINT [FK_Purchase_Vendors] FOREIGN KEY ([VendorID]) 
            REFERENCES [dbo].[Vendors] ([VendorID])
    );
    PRINT 'Table [Purchase] created.';
END
GO

-- 9. PurchaseItems Table
IF OBJECT_ID(N'[dbo].[PurchaseItems]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[PurchaseItems] (
        [PurchaseItemID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [PurchaseID] INT NOT NULL,
        [ProductID] INT NOT NULL,
        [Quantity] INT NOT NULL,
        [UnitPrice] DECIMAL(18,2) NOT NULL,
        [LineTotal] DECIMAL(18,2) NOT NULL,
        CONSTRAINT [FK_PurchaseItems_Purchase] FOREIGN KEY ([PurchaseID]) 
            REFERENCES [dbo].[Purchase] ([PurchaseID]) ON DELETE CASCADE,
        CONSTRAINT [FK_PurchaseItems_Products] FOREIGN KEY ([ProductID]) 
            REFERENCES [dbo].[Products] ([ProductID])
    );
    PRINT 'Table [PurchaseItems] created.';
END
GO

-- 10. Users Table
IF OBJECT_ID(N'[dbo].[Users]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Users] (
        [UserID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [EmployeeID] INT NULL,
        [Username] NVARCHAR(100) NOT NULL UNIQUE,
        [PasswordHash] NVARCHAR(255) NOT NULL,
        [UserRole] NVARCHAR(50) NOT NULL, -- Super Admin, Admin, Department Manager, Employee
        [DepartmentID] INT NULL,
        [IsActive] BIT NOT NULL DEFAULT 1,
        [LastLogin] DATETIME2 NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_Users_Employees] FOREIGN KEY ([EmployeeID]) 
            REFERENCES [dbo].[Employees] ([EmployeeID]),
        CONSTRAINT [FK_Users_Departments] FOREIGN KEY ([DepartmentID]) 
            REFERENCES [dbo].[Departments] ([DepartmentID])
    );
    PRINT 'Table [Users] created.';
END
GO

-- 11. Roles Table
IF OBJECT_ID(N'[dbo].[Roles]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Roles] (
        [RoleID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [RoleName] NVARCHAR(50) NOT NULL UNIQUE,
        [Description] NVARCHAR(255) NULL
    );
    PRINT 'Table [Roles] created.';
END
GO

-- 12. Permissions Table
IF OBJECT_ID(N'[dbo].[Permissions]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Permissions] (
        [PermissionID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [PermissionKey] NVARCHAR(100) NOT NULL UNIQUE,
        [Module] NVARCHAR(50) NOT NULL,
        [Description] NVARCHAR(255) NULL
    );
    PRINT 'Table [Permissions] created.';
END
GO

-- 13. RolePermissions Table
IF OBJECT_ID(N'[dbo].[RolePermissions]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[RolePermissions] (
        [RoleID] INT NOT NULL,
        [PermissionID] INT NOT NULL,
        PRIMARY KEY ([RoleID], [PermissionID]),
        CONSTRAINT [FK_RolePermissions_Roles] FOREIGN KEY ([RoleID]) 
            REFERENCES [dbo].[Roles] ([RoleID]) ON DELETE CASCADE,
        CONSTRAINT [FK_RolePermissions_Permissions] FOREIGN KEY ([PermissionID]) 
            REFERENCES [dbo].[Permissions] ([PermissionID]) ON DELETE CASCADE
    );
    PRINT 'Table [RolePermissions] created.';
END
GO

-- 14. Tasks Table (Operations)
IF OBJECT_ID(N'[dbo].[Tasks]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Tasks] (
        [TaskID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [Title] NVARCHAR(250) NOT NULL,
        [Description] NVARCHAR(1000) NULL,
        [DepartmentID] INT NOT NULL,
        [AssignedToEmployeeID] INT NULL,
        [DueDate] DATE NOT NULL,
        [Priority] NVARCHAR(50) NOT NULL DEFAULT 'Medium', -- Low, Medium, High, Critical
        [Status] NVARCHAR(50) NOT NULL DEFAULT 'Pending',   -- Pending, In Progress, Completed, On Hold
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        [UpdatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_Tasks_Departments] FOREIGN KEY ([DepartmentID]) 
            REFERENCES [dbo].[Departments] ([DepartmentID]),
        CONSTRAINT [FK_Tasks_Employees] FOREIGN KEY ([AssignedToEmployeeID]) 
            REFERENCES [dbo].[Employees] ([EmployeeID])
    );
    PRINT 'Table [Tasks] created.';
END
GO

-- 15. AuditLogs Table
IF OBJECT_ID(N'[dbo].[AuditLogs]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[AuditLogs] (
        [LogID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [UserID] INT NULL,
        [Action] NVARCHAR(100) NOT NULL,
        [Module] NVARCHAR(100) NOT NULL,
        [Details] NVARCHAR(MAX) NULL,
        [IPAddress] NVARCHAR(50) NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_AuditLogs_Users] FOREIGN KEY ([UserID]) 
            REFERENCES [dbo].[Users] ([UserID]) ON DELETE SET NULL
    );
    PRINT 'Table [AuditLogs] created.';
END
GO

-- 16. AIConversationHistory Table
IF OBJECT_ID(N'[dbo].[AIConversationHistory]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[AIConversationHistory] (
        [ConversationID] NVARCHAR(50) NOT NULL PRIMARY KEY,
        [UserID] INT NOT NULL,
        [Title] NVARCHAR(250) NOT NULL DEFAULT 'New Conversation',
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        [UpdatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_AIConversations_Users] FOREIGN KEY ([UserID]) 
            REFERENCES [dbo].[Users] ([UserID]) ON DELETE CASCADE
    );
    PRINT 'Table [AIConversationHistory] created.';
END
GO

-- 17. AIMessageHistory Table
IF OBJECT_ID(N'[dbo].[AIMessageHistory]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[AIMessageHistory] (
        [MessageID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [ConversationID] NVARCHAR(50) NOT NULL,
        [Role] NVARCHAR(20) NOT NULL, -- user, assistant, system, tool
        [Content] NVARCHAR(MAX) NOT NULL,
        [ToolCallsJson] NVARCHAR(MAX) NULL,
        [ToolResultsJson] NVARCHAR(MAX) NULL,
        [StructuredDataJson] NVARCHAR(MAX) NULL,
        [Language] NVARCHAR(20) NULL DEFAULT 'English',
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_AIMessages_Conversations] FOREIGN KEY ([ConversationID]) 
            REFERENCES [dbo].[AIConversationHistory] ([ConversationID]) ON DELETE CASCADE
    );
    PRINT 'Table [AIMessageHistory] created.';
END
GO

-- 18. Notifications Table
IF OBJECT_ID(N'[dbo].[Notifications]', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Notifications] (
        [NotificationID] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [UserID] INT NOT NULL,
        [Title] NVARCHAR(200) NOT NULL,
        [Message] NVARCHAR(1000) NOT NULL,
        [IsRead] BIT NOT NULL DEFAULT 0,
        [Type] NVARCHAR(50) NOT NULL DEFAULT 'info', -- info, success, warning, alert
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT [FK_Notifications_Users] FOREIGN KEY ([UserID]) 
            REFERENCES [dbo].[Users] ([UserID]) ON DELETE CASCADE
    );
    PRINT 'Table [Notifications] created.';
END
GO
