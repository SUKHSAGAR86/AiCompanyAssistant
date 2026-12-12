-- ============================================================================
-- Script 07: Create Stored Procedures
-- Project: AI Company Assistant
-- Description: Parameterized stored procedures for analytics and reporting.
-- Safe to re-run (CREATE OR ALTER).
-- ============================================================================

USE [AICompanyDB];
GO

-- 1. Get Employee Sales Report with Invoices
CREATE OR ALTER PROCEDURE [dbo].[sp_GetEmployeeSales]
    @EmployeeName NVARCHAR(150) = NULL,
    @EmployeeID INT = NULL,
    @StartDate DATE = NULL,
    @EndDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @StartDate IS NULL SET @StartDate = CAST(GETDATE() AS DATE);
    IF @EndDate IS NULL SET @EndDate = CAST(GETDATE() AS DATE);

    -- Find Employee ID if name is passed
    IF @EmployeeID IS NULL AND @EmployeeName IS NOT NULL
    BEGIN
        SELECT TOP 1 @EmployeeID = EmployeeID 
        FROM [dbo].[Employees] 
        WHERE EmployeeName LIKE '%' + @EmployeeName + '%';
    END

    -- Return Invoices
    SELECT 
        s.SaleID,
        s.InvoiceNumber,
        e.EmployeeName,
        c.CustomerName,
        s.SaleDate,
        s.TotalAmount,
        s.SaleStatus,
        s.PaymentStatus
    FROM [dbo].[Sales] s
    INNER JOIN [dbo].[Employees] e ON s.EmployeeID = e.EmployeeID
    INNER JOIN [dbo].[Customers] c ON s.CustomerID = c.CustomerID
    WHERE (@EmployeeID IS NULL OR s.EmployeeID = @EmployeeID)
      AND s.SaleDate BETWEEN @StartDate AND @EndDate
    ORDER BY s.SaleDate DESC, s.SaleID DESC;
END
GO

-- 2. Get Complete Invoice Details
CREATE OR ALTER PROCEDURE [dbo].[sp_GetInvoiceDetails]
    @InvoiceNumber NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    -- Header
    SELECT 
        s.SaleID,
        s.InvoiceNumber,
        s.SaleDate,
        s.SubTotal,
        s.TaxAmount,
        s.DiscountAmount,
        s.TotalAmount,
        s.SaleStatus,
        s.PaymentStatus,
        s.Notes,
        e.EmployeeID,
        e.EmployeeName,
        d.DepartmentName,
        c.CustomerID,
        c.CustomerName,
        c.Email AS CustomerEmail,
        c.Phone AS CustomerPhone,
        c.Address AS CustomerAddress
    FROM [dbo].[Sales] s
    INNER JOIN [dbo].[Employees] e ON s.EmployeeID = e.EmployeeID
    INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
    INNER JOIN [dbo].[Customers] c ON s.CustomerID = c.CustomerID
    WHERE s.InvoiceNumber = @InvoiceNumber;

    -- Items
    SELECT 
        si.SaleItemID,
        si.ProductID,
        p.ProductCode,
        p.ProductName,
        p.Category,
        si.Quantity,
        si.UnitPrice,
        si.LineTotal
    FROM [dbo].[SaleItems] si
    INNER JOIN [dbo].[Sales] s ON si.SaleID = s.SaleID
    INNER JOIN [dbo].[Products] p ON si.ProductID = p.ProductID
    WHERE s.InvoiceNumber = @InvoiceNumber;
END
GO

-- 3. Get Dashboard Summary
CREATE OR ALTER PROCEDURE [dbo].[sp_GetDashboardSummary]
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Today DATE = CAST(GETDATE() AS DATE);
    DECLARE @StartOfMonth DATE = DATEFROMPARTS(YEAR(@Today), MONTH(@Today), 1);
    DECLARE @EndOfMonth DATE = EOMONTH(@Today);

    DECLARE @TotalEmployees INT = (SELECT COUNT(*) FROM [dbo].[Employees] WHERE EmployeeStatus = 'Active');
    DECLARE @TotalDepartments INT = (SELECT COUNT(*) FROM [dbo].[Departments] WHERE IsActive = 1);
    
    DECLARE @TodaySales DECIMAL(18,2) = ISNULL((
        SELECT SUM(TotalAmount) FROM [dbo].[Sales] 
        WHERE SaleDate = @Today AND SaleStatus = 'Completed'
    ), 0.00);

    DECLARE @MonthlySales DECIMAL(18,2) = ISNULL((
        SELECT SUM(TotalAmount) FROM [dbo].[Sales] 
        WHERE SaleDate BETWEEN @StartOfMonth AND @EndOfMonth AND SaleStatus = 'Completed'
    ), 0.00);

    DECLARE @MonthlyPurchase DECIMAL(18,2) = ISNULL((
        SELECT SUM(TotalAmount) FROM [dbo].[Purchase] 
        WHERE PurchaseDate BETWEEN @StartOfMonth AND @EndOfMonth AND PurchaseStatus = 'Completed'
    ), 0.00);

    DECLARE @PendingTasks INT = (
        SELECT COUNT(*) FROM [dbo].[Tasks] 
        WHERE Status IN ('Pending', 'In Progress')
    );

    SELECT 
        @TotalEmployees AS TotalEmployees,
        @TotalDepartments AS TotalDepartments,
        @TodaySales AS TodaySales,
        @MonthlySales AS MonthlySales,
        @MonthlyPurchase AS MonthlyPurchase,
        @PendingTasks AS PendingTasks;
END
GO

-- 4. Get Department-wise Employee Count & Managers
CREATE OR ALTER PROCEDURE [dbo].[sp_GetDepartmentEmployeeCount]
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        d.DepartmentID,
        d.DepartmentName,
        m.EmployeeName AS ManagerName,
        COUNT(e.EmployeeID) AS ActiveEmployeeCount,
        ISNULL(SUM(e.Salary), 0.00) AS TotalMonthlyPayroll
    FROM [dbo].[Departments] d
    LEFT JOIN [dbo].[Employees] m ON d.ManagerEmployeeID = m.EmployeeID
    LEFT JOIN [dbo].[Employees] e ON d.DepartmentID = e.DepartmentID AND e.EmployeeStatus = 'Active'
    WHERE d.IsActive = 1
    GROUP BY d.DepartmentID, d.DepartmentName, m.EmployeeName
    ORDER BY ActiveEmployeeCount DESC;
END
GO

-- 5. Get Financial Summary
CREATE OR ALTER PROCEDURE [dbo].[sp_GetFinancialSummary]
    @StartDate DATE = NULL,
    @EndDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @StartDate IS NULL SET @StartDate = DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1);
    IF @EndDate IS NULL SET @EndDate = EOMONTH(GETDATE());

    DECLARE @TotalRevenue DECIMAL(18,2) = ISNULL((
        SELECT SUM(TotalAmount) FROM [dbo].[Sales]
        WHERE SaleDate BETWEEN @StartDate AND @EndDate AND SaleStatus = 'Completed'
    ), 0.00);

    DECLARE @TotalExpenses DECIMAL(18,2) = ISNULL((
        SELECT SUM(TotalAmount) FROM [dbo].[Purchase]
        WHERE PurchaseDate BETWEEN @StartDate AND @EndDate AND PurchaseStatus = 'Completed'
    ), 0.00);

    DECLARE @PendingReceivables DECIMAL(18,2) = ISNULL((
        SELECT SUM(TotalAmount) FROM [dbo].[Sales]
        WHERE PaymentStatus = 'Pending'
    ), 0.00);

    DECLARE @PendingPayables DECIMAL(18,2) = ISNULL((
        SELECT SUM(TotalAmount) FROM [dbo].[Purchase]
        WHERE PaymentStatus = 'Pending'
    ), 0.00);

    SELECT 
        @TotalRevenue AS TotalRevenue,
        @TotalExpenses AS TotalExpenses,
        (@TotalRevenue - @TotalExpenses) AS NetProfit,
        @PendingReceivables AS PendingReceivables,
        @PendingPayables AS PendingPayables,
        @StartDate AS StartDate,
        @EndDate AS EndDate;
END
GO

PRINT 'All stored procedures created successfully.';
GO
