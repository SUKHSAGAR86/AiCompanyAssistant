-- ============================================================================
-- Script 05: Insert Sample Business Data
-- Project: AI Company Assistant
-- Description: Seeds Customers, Vendors, Products, Sales, Purchases, and Tasks
-- Note: Uses relative dates (GETDATE()) so today's and this month's queries match!
-- ============================================================================

USE [AICompanyDB];
GO

SET NOCOUNT ON;

-- 1. Seed Customers
IF NOT EXISTS (SELECT 1 FROM [dbo].[Customers] WHERE CustomerName = N'ABC Traders')
BEGIN
    INSERT INTO [dbo].[Customers] ([CustomerName], [Email], [Phone], [Address], [City], [State]) VALUES
    (N'ABC Traders', N'contact@abctraders.com', N'+91 91234 56780', N'12 Commercial Ring Road', N'Mumbai', N'Maharashtra'),
    (N'XYZ Solutions', N'procure@xyzsolutions.in', N'+91 91234 56781', N'45 Cyber Towers, HITEC City', N'Hyderabad', N'Telangana'),
    (N'PQR Enterprises', N'info@pqrenterprises.com', N'+91 91234 56782', N'78 Industrial Area Phase 2', N'Bangalore', N'Karnataka'),
    (N'Zenith Global Corp', N'orders@zenithglobal.com', N'+91 91234 56783', N'90 Connaught Place', N'New Delhi', N'Delhi'),
    (N'Apex Infotech Ltd', N'accounts@apexinfotech.com', N'+91 91234 56784', N'14 SG Highway', N'Ahmedabad', N'Gujarat'),
    (N'Sunrise Healthcare', N'supply@sunrisehealth.org', N'+91 91234 56785', N'22 Park Street', N'Kolkata', N'West Bengal'),
    (N'BlueSky Logistics', N'ops@blueskylogistics.in', N'+91 91234 56786', N'5 Anna Salai', N'Chennai', N'Tamil Nadu');
    PRINT 'Customers seeded.';
END
GO

-- 2. Seed Vendors
IF NOT EXISTS (SELECT 1 FROM [dbo].[Vendors] WHERE VendorName = N'Dell Technologies India')
BEGIN
    INSERT INTO [dbo].[Vendors] ([VendorName], [ContactPerson], [Email], [Phone], [Address], [City]) VALUES
    (N'Dell Technologies India', N'Alok Kumar', N'sales@dell-india.com', N'+91 80 1234 5601', N'Inner Ring Road', N'Bangalore'),
    (N'Cisco Systems Networking', N'Renu Bala', N'orders@cisco-dist.in', N'+91 80 1234 5602', N'Electronic City Phase 1', N'Bangalore'),
    (N'Supreme Office Supplies', N'Gopal Das', N'gopal@supremesupplies.com', N'+91 11 1234 5603', N'Okhla Phase 3', N'New Delhi'),
    (N'HP Enterprise Hardware', N'Tarun Kapoor', N'sales@hp-enterprise.in', N'+91 22 1234 5604', N'BKC Bandra East', N'Mumbai'),
    (N'Amazon Cloud Services India', N'Pooja Nair', N'billing@aws-partner.in', N'+91 22 1234 5605', N'Lower Parel', N'Mumbai'),
    (N'Global Logistics Fleet', N'Harish Patel', N'fleet@globallogistics.com', N'+91 79 1234 5606', N'Narol Circle', N'Ahmedabad');
    PRINT 'Vendors seeded.';
END
GO

-- 3. Seed Products
IF NOT EXISTS (SELECT 1 FROM [dbo].[Products] WHERE ProductCode = N'PROD-101')
BEGIN
    INSERT INTO [dbo].[Products] ([ProductCode], [ProductName], [Category], [UnitPrice], [StockQuantity], [IsActive]) VALUES
    (N'PROD-101', N'Enterprise Cloud Server License', N'Software', 35000.00, 500, 1),
    (N'PROD-102', N'Dell Latitude Business Laptop', N'Hardware', 65000.00, 120, 1),
    (N'PROD-103', N'Cisco Gigabit Enterprise Switch', N'Networking', 20000.00, 85, 1),
    (N'PROD-104', N'AI Analytics SaaS Annual Subscription', N'Software', 30000.00, 1000, 1),
    (N'PROD-105', N'Ergonomic Workstation Desk & Chair', N'Furniture', 15000.00, 200, 1),
    (N'PROD-106', N'High-Speed Color Laser Printer', N'Hardware', 25000.00, 45, 1),
    (N'PROD-107', N'Annual Cybersecurity Threat Protection', N'Software', 45000.00, 300, 1),
    (N'PROD-108', N'Industrial Barcode Scanner & Terminal', N'Hardware', 12000.00, 150, 1);
    PRINT 'Products seeded.';
END
GO

-- 4. Seed Sales and Invoices
-- Today date for dynamic matching
DECLARE @Today DATE = CAST(GETDATE() AS DATE);
DECLARE @Yesterday DATE = DATEADD(DAY, -1, @Today);
DECLARE @LastWeek DATE = DATEADD(DAY, -7, @Today);
DECLARE @TwoWeeksAgo DATE = DATEADD(DAY, -14, @Today);
DECLARE @LastMonthDate DATE = DATEADD(MONTH, -1, @Today);

DECLARE @RameshID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2002');
DECLARE @SunitaID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2003');
DECLARE @RajeshID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2004');
DECLARE @NehaID INT   = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP2005');

DECLARE @CustABC INT = (SELECT CustomerID FROM [dbo].[Customers] WHERE CustomerName = N'ABC Traders');
DECLARE @CustXYZ INT = (SELECT CustomerID FROM [dbo].[Customers] WHERE CustomerName = N'XYZ Solutions');
DECLARE @CustPQR INT = (SELECT CustomerID FROM [dbo].[Customers] WHERE CustomerName = N'PQR Enterprises');
DECLARE @CustZenith INT = (SELECT CustomerID FROM [dbo].[Customers] WHERE CustomerName = N'Zenith Global Corp');
DECLARE @CustApex INT = (SELECT CustomerID FROM [dbo].[Customers] WHERE CustomerName = N'Apex Infotech Ltd');

-- Ramesh Sharma today's sales (INV-1001, INV-1002, INV-1003) as highlighted in Master Prompt!
-- INV-1001: ABC Traders - ₹35,000
IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1001')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus], [Notes])
    VALUES ('INV-1001', @RameshID, @CustABC, @Today, 35000.00, 0.00, 0.00, 35000.00, 'Completed', 'Paid', N'Enterprise Server License sale to ABC Traders');

    DECLARE @Sale1 INT = SCOPE_IDENTITY();
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (@Sale1, (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-101'), 1, 35000.00, 35000.00);
END

-- INV-1002: XYZ Solutions - ₹20,000
IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1002')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus], [Notes])
    VALUES ('INV-1002', @RameshID, @CustXYZ, @Today, 20000.00, 0.00, 0.00, 20000.00, 'Completed', 'Paid', N'Cisco Gigabit Enterprise Switch sale to XYZ Solutions');

    DECLARE @Sale2 INT = SCOPE_IDENTITY();
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (@Sale2, (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-103'), 1, 20000.00, 20000.00);
END

-- INV-1003: PQR Enterprises - ₹30,000
IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1003')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus], [Notes])
    VALUES ('INV-1003', @RameshID, @CustPQR, @Today, 30000.00, 0.00, 0.00, 30000.00, 'Completed', 'Paid', N'AI Analytics SaaS Subscription to PQR Enterprises');

    DECLARE @Sale3 INT = SCOPE_IDENTITY();
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (@Sale3, (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-104'), 1, 30000.00, 30000.00);
END

-- Additional Sales across different dates for rich trend and department comparison
IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1004')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus])
    VALUES ('INV-1004', @SunitaID, @CustZenith, @Today, 65000.00, 0.00, 0.00, 65000.00, 'Completed', 'Paid');
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (SCOPE_IDENTITY(), (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-102'), 1, 65000.00, 65000.00);
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1005')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus])
    VALUES ('INV-1005', @RajeshID, @CustApex, @Yesterday, 45000.00, 0.00, 0.00, 45000.00, 'Completed', 'Paid');
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (SCOPE_IDENTITY(), (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-107'), 1, 45000.00, 45000.00);
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1006')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus])
    VALUES ('INV-1006', @RameshID, @CustZenith, @Yesterday, 70000.00, 0.00, 0.00, 70000.00, 'Completed', 'Paid');
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (SCOPE_IDENTITY(), (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-101'), 2, 35000.00, 70000.00);
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1007')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus])
    VALUES ('INV-1007', @NehaID, @CustABC, @LastWeek, 90000.00, 0.00, 0.00, 90000.00, 'Completed', 'Paid');
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (SCOPE_IDENTITY(), (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-104'), 3, 30000.00, 90000.00);
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1008')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus])
    VALUES ('INV-1008', @SunitaID, @CustPQR, @TwoWeeksAgo, 130000.00, 0.00, 0.00, 130000.00, 'Completed', 'Pending');
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (SCOPE_IDENTITY(), (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-102'), 2, 65000.00, 130000.00);
END

-- Last month sales
IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1009')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus])
    VALUES ('INV-1009', @RameshID, @CustApex, @LastMonthDate, 105000.00, 0.00, 0.00, 105000.00, 'Completed', 'Paid');
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (SCOPE_IDENTITY(), (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-101'), 3, 35000.00, 105000.00);
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[Sales] WHERE InvoiceNumber = 'INV-1010')
BEGIN
    INSERT INTO [dbo].[Sales] ([InvoiceNumber], [EmployeeID], [CustomerID], [SaleDate], [SubTotal], [TaxAmount], [DiscountAmount], [TotalAmount], [SaleStatus], [PaymentStatus])
    VALUES ('INV-1010', @RajeshID, @CustXYZ, @LastMonthDate, 80000.00, 0.00, 0.00, 80000.00, 'Completed', 'Paid');
    INSERT INTO [dbo].[SaleItems] ([SaleID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (SCOPE_IDENTITY(), (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-103'), 4, 20000.00, 80000.00);
END

-- 5. Seed Purchases
DECLARE @SureshPurchID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP3001');
DECLARE @ManojPurchID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP3002');

DECLARE @VenDell INT = (SELECT VendorID FROM [dbo].[Vendors] WHERE VendorName = N'Dell Technologies India');
DECLARE @VenCisco INT = (SELECT VendorID FROM [dbo].[Vendors] WHERE VendorName = N'Cisco Systems Networking');
DECLARE @VenSupreme INT = (SELECT VendorID FROM [dbo].[Vendors] WHERE VendorName = N'Supreme Office Supplies');
DECLARE @VenAWS INT = (SELECT VendorID FROM [dbo].[Vendors] WHERE VendorName = N'Amazon Cloud Services India');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Purchase] WHERE InvoiceNumber = 'PO-2001')
BEGIN
    INSERT INTO [dbo].[Purchase] ([InvoiceNumber], [EmployeeID], [VendorID], [PurchaseDate], [SubTotal], [TaxAmount], [TotalAmount], [PurchaseStatus], [PaymentStatus], [Notes])
    VALUES ('PO-2001', @SureshPurchID, @VenDell, @Today, 195000.00, 0.00, 195000.00, 'Completed', 'Paid', N'Procurement of 3 Dell Laptops for engineering');

    DECLARE @Purch1 INT = SCOPE_IDENTITY();
    INSERT INTO [dbo].[PurchaseItems] ([PurchaseID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (@Purch1, (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-102'), 3, 65000.00, 195000.00);
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[Purchase] WHERE InvoiceNumber = 'PO-2002')
BEGIN
    INSERT INTO [dbo].[Purchase] ([InvoiceNumber], [EmployeeID], [VendorID], [PurchaseDate], [SubTotal], [TaxAmount], [TotalAmount], [PurchaseStatus], [PaymentStatus], [Notes])
    VALUES ('PO-2002', @ManojPurchID, @VenCisco, @Yesterday, 40000.00, 0.00, 40000.00, 'Completed', 'Paid', N'Network routers and switch replenishment');

    DECLARE @Purch2 INT = SCOPE_IDENTITY();
    INSERT INTO [dbo].[PurchaseItems] ([PurchaseID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (@Purch2, (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-103'), 2, 20000.00, 40000.00);
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[Purchase] WHERE InvoiceNumber = 'PO-2003')
BEGIN
    INSERT INTO [dbo].[Purchase] ([InvoiceNumber], [EmployeeID], [VendorID], [PurchaseDate], [SubTotal], [TaxAmount], [TotalAmount], [PurchaseStatus], [PaymentStatus], [Notes])
    VALUES ('PO-2003', @SureshPurchID, @VenSupreme, @LastWeek, 30000.00, 0.00, 30000.00, 'Completed', 'Paid', N'Office furniture and supplies');

    DECLARE @Purch3 INT = SCOPE_IDENTITY();
    INSERT INTO [dbo].[PurchaseItems] ([PurchaseID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (@Purch3, (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-105'), 2, 15000.00, 30000.00);
END

IF NOT EXISTS (SELECT 1 FROM [dbo].[Purchase] WHERE InvoiceNumber = 'PO-2004')
BEGIN
    INSERT INTO [dbo].[Purchase] ([InvoiceNumber], [EmployeeID], [VendorID], [PurchaseDate], [SubTotal], [TaxAmount], [TotalAmount], [PurchaseStatus], [PaymentStatus], [Notes])
    VALUES ('PO-2004', @ManojPurchID, @VenAWS, @LastMonthDate, 85000.00, 0.00, 85000.00, 'Completed', 'Paid', N'Monthly Cloud Servers infrastructure invoice');

    DECLARE @Purch4 INT = SCOPE_IDENTITY();
    INSERT INTO [dbo].[PurchaseItems] ([PurchaseID], [ProductID], [Quantity], [UnitPrice], [LineTotal])
    VALUES (@Purch4, (SELECT ProductID FROM [dbo].[Products] WHERE ProductCode = 'PROD-101'), 2, 42500.00, 85000.00);
END

-- 6. Seed Operations Tasks
DECLARE @OpsDeptID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'Operations');
DECLARE @ITDeptID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'IT');
DECLARE @SalesDeptID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'Sales');
DECLARE @HRDeptID INT = (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'HR');

DECLARE @ArjunID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP6001');
DECLARE @KaranID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP6002');
DECLARE @AmitID INT = (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP1002');

IF NOT EXISTS (SELECT 1 FROM [dbo].[Tasks] WHERE Title = N'Quarterly Warehouse Inventory Audit')
BEGIN
    INSERT INTO [dbo].[Tasks] ([Title], [Description], [DepartmentID], [AssignedToEmployeeID], [DueDate], [Priority], [Status])
    VALUES
    (N'Quarterly Warehouse Inventory Audit', N'Conduct physical verification of hardware and stock items in central hub', @OpsDeptID, @KaranID, DATEADD(DAY, 3, @Today), 'High', 'Pending'),
    (N'Optimize Supply Chain Dispatch Routes', N'Review fleet dispatch schedules to minimize transit delays by 15%', @OpsDeptID, @ArjunID, DATEADD(DAY, 7, @Today), 'Medium', 'In Progress'),
    (N'Upgrade Database Server Security Patches', N'Deploy latest cumulative updates and security patches to SQL cluster', @ITDeptID, @AmitID, DATEADD(DAY, 2, @Today), 'Critical', 'Pending'),
    (N'Q4 Sales Pipeline Review and Target Allocation', N'Finalize regional target allocations for enterprise product line', @SalesDeptID, @RameshID, DATEADD(DAY, 5, @Today), 'High', 'In Progress'),
    (N'Complete Annual Employee Appraisal Cycle', N'Collect manager performance reviews for 1,000+ employees', @HRDeptID, (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP4001'), DATEADD(DAY, 10, @Today), 'High', 'Pending'),
    (N'Monthly GST & Tax Compliance Filing', N'Reconcile purchase ITC with GSTR-2B and complete tax filing', (SELECT DepartmentID FROM [dbo].[Departments] WHERE DepartmentName = N'Accounts'), (SELECT EmployeeID FROM [dbo].[Employees] WHERE EmployeeCode = 'EMP5002'), DATEADD(DAY, 4, @Today), 'Critical', 'Completed');
    PRINT 'Tasks seeded.';
END

PRINT 'Sample business data seeded successfully.';
GO
