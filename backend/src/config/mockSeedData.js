import bcrypt from 'bcryptjs';

// Pre-hashed Password@123
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync('Password@123', 10);
const ADMIN_PASSWORD_HASH = bcrypt.hashSync('Admin@123', 10);

const getTodayDate = () => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

const getRelativeDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const getRelativeMonthDate = (offsetMonths) => {
  const d = new Date();
  d.setMonth(d.getMonth() + offsetMonths);
  return d.toISOString().split('T')[0];
};

export class InMemoryStore {
  constructor() {
    this.initData();
  }

  initData() {
    const today = getTodayDate();
    const yesterday = getRelativeDate(-1);
    const threeDaysAgo = getRelativeDate(-3);
    const fiveDaysAgo = getRelativeDate(-5);
    const lastWeek = getRelativeDate(-7);
    const tenDaysAgo = getRelativeDate(-10);
    const twoWeeksAgo = getRelativeDate(-14);
    const lastMonth = getRelativeMonthDate(-1);
    const twoMonthsAgo = getRelativeMonthDate(-2);

    this.departments = [
      { DepartmentID: 1, DepartmentName: 'IT', Description: 'Information Technology, Software Development, Infrastructure & Support', ManagerEmployeeID: 1, IsActive: 1 },
      { DepartmentID: 2, DepartmentName: 'Sales', Description: 'Domestic & International Sales, Business Development, Client Acquisition', ManagerEmployeeID: 5, IsActive: 1 },
      { DepartmentID: 3, DepartmentName: 'Purchase', Description: 'Procurement, Vendor Management, Sourcing & Material Acquisition', ManagerEmployeeID: 10, IsActive: 1 },
      { DepartmentID: 4, DepartmentName: 'HR', Description: 'Human Resources, Talent Acquisition, Employee Relations, Payroll', ManagerEmployeeID: 13, IsActive: 1 },
      { DepartmentID: 5, DepartmentName: 'Accounts', Description: 'Finance, Accounting, Invoicing, Tax, Financial Reporting', ManagerEmployeeID: 16, IsActive: 1 },
      { DepartmentID: 6, DepartmentName: 'Operations', Description: 'Supply Chain, Logistics, Daily Facility & Warehouse Operations', ManagerEmployeeID: 19, IsActive: 1 },
      { DepartmentID: 7, DepartmentName: 'Administration', Description: 'Corporate Administration, Office Facilities, Legal & Executive Services', ManagerEmployeeID: 21, IsActive: 1 }
    ];

    this.employees = [
      // IT
      { EmployeeID: 1, EmployeeCode: 'EMP1001', EmployeeName: 'Priya Patel', Email: 'priya.patel@company.com', Phone: '+91 98765 43210', DepartmentID: 1, Designation: 'IT Manager & Tech Lead', JoiningDate: '2021-03-15', Salary: 135000, EmployeeStatus: 'Active' },
      { EmployeeID: 2, EmployeeCode: 'EMP1002', EmployeeName: 'Amit Verma', Email: 'amit.verma@company.com', Phone: '+91 98765 43211', DepartmentID: 1, Designation: 'Senior Software Engineer', JoiningDate: '2022-06-01', Salary: 95000, EmployeeStatus: 'Active' },
      { EmployeeID: 3, EmployeeCode: 'EMP1003', EmployeeName: 'Kavita Joshi', Email: 'kavita.joshi@company.com', Phone: '+91 98765 43212', DepartmentID: 1, Designation: 'Database Administrator', JoiningDate: '2023-01-10', Salary: 88000, EmployeeStatus: 'Active' },
      { EmployeeID: 4, EmployeeCode: 'EMP1004', EmployeeName: 'Rohan Kulkarni', Email: 'rohan.k@company.com', Phone: '+91 98765 43213', DepartmentID: 1, Designation: 'Cloud Infrastructure Specialist', JoiningDate: '2024-02-15', Salary: 85000, EmployeeStatus: 'Active' },
      
      // Sales (Ramesh Sharma!)
      { EmployeeID: 5, EmployeeCode: 'EMP2001', EmployeeName: 'Vikram Singh', Email: 'vikram.singh@company.com', Phone: '+91 98765 43220', DepartmentID: 2, Designation: 'Sales Director', JoiningDate: '2020-01-10', Salary: 145000, EmployeeStatus: 'Active' },
      { EmployeeID: 6, EmployeeCode: 'EMP2002', EmployeeName: 'Ramesh Sharma', Email: 'ramesh.sharma@company.com', Phone: '+91 98765 43221', DepartmentID: 2, Designation: 'Senior Sales Executive', JoiningDate: '2022-04-12', Salary: 78000, EmployeeStatus: 'Active' },
      { EmployeeID: 7, EmployeeCode: 'EMP2003', EmployeeName: 'Sunita Menon', Email: 'sunita.menon@company.com', Phone: '+91 98765 43222', DepartmentID: 2, Designation: 'Enterprise Sales Specialist', JoiningDate: '2023-03-01', Salary: 75000, EmployeeStatus: 'Active' },
      { EmployeeID: 8, EmployeeCode: 'EMP2004', EmployeeName: 'Rajesh Kumar', Email: 'rajesh.kumar@company.com', Phone: '+91 98765 43223', DepartmentID: 2, Designation: 'Area Sales Executive', JoiningDate: '2023-08-20', Salary: 65000, EmployeeStatus: 'Active' },
      { EmployeeID: 9, EmployeeCode: 'EMP2005', EmployeeName: 'Neha Nair', Email: 'neha.nair@company.com', Phone: '+91 98765 43224', DepartmentID: 2, Designation: 'Client Relationship Manager', JoiningDate: '2024-05-10', Salary: 70000, EmployeeStatus: 'Active' },

      // Purchase
      { EmployeeID: 10, EmployeeCode: 'EMP3001', EmployeeName: 'Suresh Verma', Email: 'suresh.verma@company.com', Phone: '+91 98765 43230', DepartmentID: 3, Designation: 'Head of Procurement', JoiningDate: '2020-07-01', Salary: 125000, EmployeeStatus: 'Active' },
      { EmployeeID: 11, EmployeeCode: 'EMP3002', EmployeeName: 'Manoj Tiwari', Email: 'manoj.tiwari@company.com', Phone: '+91 98765 43231', DepartmentID: 3, Designation: 'Senior Procurement Specialist', JoiningDate: '2022-09-15', Salary: 72000, EmployeeStatus: 'Active' },
      { EmployeeID: 12, EmployeeCode: 'EMP3003', EmployeeName: 'Ananya Sen', Email: 'ananya.sen@company.com', Phone: '+91 98765 43232', DepartmentID: 3, Designation: 'Vendor Sourcing Officer', JoiningDate: '2023-11-01', Salary: 62000, EmployeeStatus: 'Active' },

      // HR
      { EmployeeID: 13, EmployeeCode: 'EMP4001', EmployeeName: 'Anita Roy', Email: 'anita.roy@company.com', Phone: '+91 98765 43240', DepartmentID: 4, Designation: 'HR Director', JoiningDate: '2019-11-15', Salary: 130000, EmployeeStatus: 'Active' },
      { EmployeeID: 14, EmployeeCode: 'EMP4002', EmployeeName: 'Pooja Hegde', Email: 'pooja.hegde@company.com', Phone: '+91 98765 43241', DepartmentID: 4, Designation: 'Talent Acquisition Lead', JoiningDate: '2022-02-14', Salary: 74000, EmployeeStatus: 'Active' },
      { EmployeeID: 15, EmployeeCode: 'EMP4003', EmployeeName: 'Sanjay Rao', Email: 'sanjay.rao@company.com', Phone: '+91 98765 43242', DepartmentID: 4, Designation: 'HR Operations & Payroll Specialist', JoiningDate: '2024-03-01', Salary: 65000, EmployeeStatus: 'Active' },

      // Accounts
      { EmployeeID: 16, EmployeeCode: 'EMP5001', EmployeeName: 'Deepa Gupta', Email: 'deepa.gupta@company.com', Phone: '+91 98765 43250', DepartmentID: 5, Designation: 'Chief Financial Controller', JoiningDate: '2018-09-01', Salary: 150000, EmployeeStatus: 'Active' },
      { EmployeeID: 17, EmployeeCode: 'EMP5002', EmployeeName: 'Rahul Saxena', Email: 'rahul.saxena@company.com', Phone: '+91 98765 43251', DepartmentID: 5, Designation: 'Senior Accountant', JoiningDate: '2021-08-10', Salary: 80000, EmployeeStatus: 'Active' },
      { EmployeeID: 18, EmployeeCode: 'EMP5003', EmployeeName: 'Meera Krishnan', Email: 'meera.k@company.com', Phone: '+91 98765 43252', DepartmentID: 5, Designation: 'Tax & Compliance Officer', JoiningDate: '2023-04-05', Salary: 72000, EmployeeStatus: 'Active' },

      // Operations
      { EmployeeID: 19, EmployeeCode: 'EMP6001', EmployeeName: 'Arjun Mehta', Email: 'arjun.mehta@company.com', Phone: '+91 98765 43260', DepartmentID: 6, Designation: 'Operations Director', JoiningDate: '2020-04-01', Salary: 138000, EmployeeStatus: 'Active' },
      { EmployeeID: 20, EmployeeCode: 'EMP6002', EmployeeName: 'Karan Bhatia', Email: 'karan.bhatia@company.com', Phone: '+91 98765 43261', DepartmentID: 6, Designation: 'Supply Chain Logistics Lead', JoiningDate: '2022-10-18', Salary: 75000, EmployeeStatus: 'Active' },

      // Admin
      { EmployeeID: 21, EmployeeCode: 'EMP7001', EmployeeName: 'Sunil Kapoor', Email: 'sunil.kapoor@company.com', Phone: '+91 98765 43270', DepartmentID: 7, Designation: 'Head of Administration & Facilities', JoiningDate: '2019-02-10', Salary: 110000, EmployeeStatus: 'Active' }
    ];

    this.customers = [
      { CustomerID: 1, CustomerName: 'ABC Traders', Email: 'contact@abctraders.com', Phone: '+91 91234 56780', Address: '12 Commercial Ring Road', City: 'Mumbai', State: 'Maharashtra' },
      { CustomerID: 2, CustomerName: 'XYZ Solutions', Email: 'procure@xyzsolutions.in', Phone: '+91 91234 56781', Address: '45 Cyber Towers, HITEC City', City: 'Hyderabad', State: 'Telangana' },
      { CustomerID: 3, CustomerName: 'PQR Enterprises', Email: 'info@pqrenterprises.com', Phone: '+91 91234 56782', Address: '78 Industrial Area Phase 2', City: 'Bangalore', State: 'Karnataka' },
      { CustomerID: 4, CustomerName: 'Zenith Global Corp', Email: 'orders@zenithglobal.com', Phone: '+91 91234 56783', Address: '90 Connaught Place', City: 'New Delhi', State: 'Delhi' },
      { CustomerID: 5, CustomerName: 'Apex Infotech Ltd', Email: 'accounts@apexinfotech.com', Phone: '+91 91234 56784', Address: '14 SG Highway', City: 'Ahmedabad', State: 'Gujarat' },
      { CustomerID: 6, CustomerName: 'Sunrise Healthcare', Email: 'supply@sunrisehealth.org', Phone: '+91 91234 56785', Address: '22 Park Street', City: 'Kolkata', State: 'West Bengal' },
      { CustomerID: 7, CustomerName: 'BlueSky Logistics', Email: 'ops@blueskylogistics.in', Phone: '+91 91234 56786', Address: '5 Anna Salai', City: 'Chennai', State: 'Tamil Nadu' }
    ];

    this.vendors = [
      { VendorID: 1, VendorName: 'Dell Technologies India', ContactPerson: 'Alok Kumar', Email: 'sales@dell-india.com', Phone: '+91 80 1234 5601', Address: 'Inner Ring Road', City: 'Bangalore' },
      { VendorID: 2, VendorName: 'Cisco Systems Networking', ContactPerson: 'Renu Bala', Email: 'orders@cisco-dist.in', Phone: '+91 80 1234 5602', Address: 'Electronic City Phase 1', City: 'Bangalore' },
      { VendorID: 3, VendorName: 'Supreme Office Supplies', ContactPerson: 'Gopal Das', Email: 'gopal@supremesupplies.com', Phone: '+91 11 1234 5603', Address: 'Okhla Phase 3', City: 'New Delhi' },
      { VendorID: 4, VendorName: 'HP Enterprise Hardware', ContactPerson: 'Tarun Kapoor', Email: 'sales@hp-enterprise.in', Phone: '+91 22 1234 5604', Address: 'BKC Bandra East', City: 'Mumbai' },
      { VendorID: 5, VendorName: 'Amazon Cloud Services India', ContactPerson: 'Pooja Nair', Email: 'billing@aws-partner.in', Phone: '+91 22 1234 5605', Address: 'Lower Parel', City: 'Mumbai' },
      { VendorID: 6, VendorName: 'Global Logistics Fleet', ContactPerson: 'Harish Patel', Email: 'fleet@globallogistics.com', Phone: '+91 79 1234 5606', Address: 'Narol Circle', City: 'Ahmedabad' }
    ];

    this.products = [
      { ProductID: 1, ProductCode: 'PROD-101', ProductName: 'Enterprise Cloud Server License', Category: 'Software', UnitPrice: 35000, StockQuantity: 500, IsActive: 1 },
      { ProductID: 2, ProductCode: 'PROD-102', ProductName: 'Dell Latitude Business Laptop', Category: 'Hardware', UnitPrice: 65000, StockQuantity: 120, IsActive: 1 },
      { ProductID: 3, ProductCode: 'PROD-103', ProductName: 'Cisco Gigabit Enterprise Switch', Category: 'Networking', UnitPrice: 20000, StockQuantity: 85, IsActive: 1 },
      { ProductID: 4, ProductCode: 'PROD-104', ProductName: 'AI Analytics SaaS Annual Subscription', Category: 'Software', UnitPrice: 30000, StockQuantity: 1000, IsActive: 1 },
      { ProductID: 5, ProductCode: 'PROD-105', ProductName: 'Ergonomic Workstation Desk & Chair', Category: 'Furniture', UnitPrice: 15000, StockQuantity: 200, IsActive: 1 },
      { ProductID: 6, ProductCode: 'PROD-106', ProductName: 'High-Speed Color Laser Printer', Category: 'Hardware', UnitPrice: 25000, StockQuantity: 45, IsActive: 1 },
      { ProductID: 7, ProductCode: 'PROD-107', ProductName: 'Annual Cybersecurity Threat Protection', Category: 'Software', UnitPrice: 45000, StockQuantity: 300, IsActive: 1 },
      { ProductID: 8, ProductCode: 'PROD-108', ProductName: 'Industrial Barcode Scanner & Terminal', Category: 'Hardware', UnitPrice: 12000, StockQuantity: 150, IsActive: 1 }
    ];

    this.sales = [
      // Ramesh Sharma today (exact match with Master Prompt examples!)
      { SaleID: 1, InvoiceNumber: 'INV-1001', EmployeeID: 6, CustomerID: 1, SaleDate: today, SubTotal: 35000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 35000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Enterprise Server License sale to ABC Traders' },
      { SaleID: 2, InvoiceNumber: 'INV-1002', EmployeeID: 6, CustomerID: 2, SaleDate: today, SubTotal: 20000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 20000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Cisco Gigabit Enterprise Switch sale to XYZ Solutions' },
      { SaleID: 3, InvoiceNumber: 'INV-1003', EmployeeID: 6, CustomerID: 3, SaleDate: today, SubTotal: 30000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 30000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'AI Analytics SaaS Subscription to PQR Enterprises' },
      // Other Sales
      { SaleID: 4, InvoiceNumber: 'INV-1004', EmployeeID: 7, CustomerID: 4, SaleDate: today, SubTotal: 65000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 65000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Dell Laptop sale' },
      { SaleID: 5, InvoiceNumber: 'INV-1005', EmployeeID: 8, CustomerID: 5, SaleDate: yesterday, SubTotal: 45000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 45000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Cybersecurity license' },
      { SaleID: 6, InvoiceNumber: 'INV-1006', EmployeeID: 6, CustomerID: 4, SaleDate: yesterday, SubTotal: 70000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 70000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: '2 Enterprise Server Licenses' },
      { SaleID: 7, InvoiceNumber: 'INV-1007', EmployeeID: 9, CustomerID: 1, SaleDate: lastWeek, SubTotal: 90000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 90000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: '3 SaaS licenses' },
      { SaleID: 8, InvoiceNumber: 'INV-1008', EmployeeID: 7, CustomerID: 3, SaleDate: twoWeeksAgo, SubTotal: 130000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 130000, SaleStatus: 'Completed', PaymentStatus: 'Pending', Notes: '2 Business Laptops' },
      { SaleID: 9, InvoiceNumber: 'INV-1009', EmployeeID: 6, CustomerID: 5, SaleDate: lastMonth, SubTotal: 105000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 105000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Last month sale' },
      { SaleID: 10, InvoiceNumber: 'INV-1010', EmployeeID: 8, CustomerID: 2, SaleDate: lastMonth, SubTotal: 80000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 80000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Last month switches' },
      // Dynamic period sales (3 days ago, 5 days ago, 10 days ago, earlier this year)
      { SaleID: 11, InvoiceNumber: 'INV-1011', EmployeeID: 6, CustomerID: 2, SaleDate: threeDaysAgo, SubTotal: 45000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 45000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Ramesh 3-days ago sale' },
      { SaleID: 12, InvoiceNumber: 'INV-1012', EmployeeID: 6, CustomerID: 3, SaleDate: tenDaysAgo, SubTotal: 60000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 60000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Ramesh 10-days ago sale' },
      { SaleID: 13, InvoiceNumber: 'INV-1013', EmployeeID: 6, CustomerID: 1, SaleDate: twoMonthsAgo, SubTotal: 120000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 120000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Ramesh Q1 annual sale' },
      { SaleID: 14, InvoiceNumber: 'INV-1014', EmployeeID: 7, CustomerID: 1, SaleDate: threeDaysAgo, SubTotal: 30000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 30000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Sunita this week sale' },
      { SaleID: 15, InvoiceNumber: 'INV-1015', EmployeeID: 7, CustomerID: 5, SaleDate: twoMonthsAgo, SubTotal: 90000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 90000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Sunita earlier this year' },
      { SaleID: 16, InvoiceNumber: 'INV-1016', EmployeeID: 8, CustomerID: 4, SaleDate: fiveDaysAgo, SubTotal: 55000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 55000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Rajesh 5-days ago sale' },
      { SaleID: 17, InvoiceNumber: 'INV-1017', EmployeeID: 8, CustomerID: 3, SaleDate: twoMonthsAgo, SubTotal: 75000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 75000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Rajesh earlier this year' },
      { SaleID: 18, InvoiceNumber: 'INV-1018', EmployeeID: 5, CustomerID: 6, SaleDate: fiveDaysAgo, SubTotal: 145000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 145000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Vikram Singh corporate deal' },
      { SaleID: 19, InvoiceNumber: 'INV-1019', EmployeeID: 5, CustomerID: 7, SaleDate: twoMonthsAgo, SubTotal: 210000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 210000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Vikram Singh enterprise contract' },
      { SaleID: 20, InvoiceNumber: 'INV-1020', EmployeeID: 9, CustomerID: 2, SaleDate: tenDaysAgo, SubTotal: 65000, TaxAmount: 0, DiscountAmount: 0, TotalAmount: 65000, SaleStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Neha Nair 10-days ago' }
    ];

    this.saleItems = [
      { SaleItemID: 1, SaleID: 1, ProductID: 1, Quantity: 1, UnitPrice: 35000, LineTotal: 35000 },
      { SaleItemID: 2, SaleID: 2, ProductID: 3, Quantity: 1, UnitPrice: 20000, LineTotal: 20000 },
      { SaleItemID: 3, SaleID: 3, ProductID: 4, Quantity: 1, UnitPrice: 30000, LineTotal: 30000 },
      { SaleItemID: 4, SaleID: 4, ProductID: 2, Quantity: 1, UnitPrice: 65000, LineTotal: 65000 },
      { SaleItemID: 5, SaleID: 5, ProductID: 7, Quantity: 1, UnitPrice: 45000, LineTotal: 45000 },
      { SaleItemID: 6, SaleID: 6, ProductID: 1, Quantity: 2, UnitPrice: 35000, LineTotal: 70000 },
      { SaleItemID: 7, SaleID: 7, ProductID: 4, Quantity: 3, UnitPrice: 30000, LineTotal: 90000 },
      { SaleItemID: 8, SaleID: 8, ProductID: 2, Quantity: 2, UnitPrice: 65000, LineTotal: 130000 },
      { SaleItemID: 9, SaleID: 9, ProductID: 1, Quantity: 3, UnitPrice: 35000, LineTotal: 105000 },
      { SaleItemID: 10, SaleID: 10, ProductID: 3, Quantity: 4, UnitPrice: 20000, LineTotal: 80000 },
      { SaleItemID: 11, SaleID: 11, ProductID: 7, Quantity: 1, UnitPrice: 45000, LineTotal: 45000 },
      { SaleItemID: 12, SaleID: 12, ProductID: 4, Quantity: 2, UnitPrice: 30000, LineTotal: 60000 },
      { SaleItemID: 13, SaleID: 13, ProductID: 2, Quantity: 2, UnitPrice: 60000, LineTotal: 120000 },
      { SaleItemID: 14, SaleID: 14, ProductID: 4, Quantity: 1, UnitPrice: 30000, LineTotal: 30000 },
      { SaleItemID: 15, SaleID: 15, ProductID: 1, Quantity: 3, UnitPrice: 30000, LineTotal: 90000 },
      { SaleItemID: 16, SaleID: 16, ProductID: 7, Quantity: 1, UnitPrice: 55000, LineTotal: 55000 },
      { SaleItemID: 17, SaleID: 17, ProductID: 3, Quantity: 3, UnitPrice: 25000, LineTotal: 75000 },
      { SaleItemID: 18, SaleID: 18, ProductID: 1, Quantity: 4, UnitPrice: 36250, LineTotal: 145000 },
      { SaleItemID: 19, SaleID: 19, ProductID: 2, Quantity: 3, UnitPrice: 70000, LineTotal: 210000 },
      { SaleItemID: 20, SaleID: 20, ProductID: 2, Quantity: 1, UnitPrice: 65000, LineTotal: 65000 }
    ];

    this.purchases = [
      { PurchaseID: 1, InvoiceNumber: 'PO-2001', EmployeeID: 10, VendorID: 1, PurchaseDate: today, SubTotal: 195000, TaxAmount: 0, TotalAmount: 195000, PurchaseStatus: 'Completed', PaymentStatus: 'Paid', Notes: '3 Dell Laptops' },
      { PurchaseID: 2, InvoiceNumber: 'PO-2002', EmployeeID: 11, VendorID: 2, PurchaseDate: yesterday, SubTotal: 40000, TaxAmount: 0, TotalAmount: 40000, PurchaseStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Network switches' },
      { PurchaseID: 3, InvoiceNumber: 'PO-2003', EmployeeID: 10, VendorID: 3, PurchaseDate: lastWeek, SubTotal: 30000, TaxAmount: 0, TotalAmount: 30000, PurchaseStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Office furniture' },
      { PurchaseID: 4, InvoiceNumber: 'PO-2004', EmployeeID: 11, VendorID: 5, PurchaseDate: lastMonth, SubTotal: 85000, TaxAmount: 0, TotalAmount: 85000, PurchaseStatus: 'Completed', PaymentStatus: 'Paid', Notes: 'Monthly cloud infrastructure' }
    ];

    this.purchaseItems = [
      { PurchaseItemID: 1, PurchaseID: 1, ProductID: 2, Quantity: 3, UnitPrice: 65000, LineTotal: 195000 },
      { PurchaseItemID: 2, PurchaseID: 2, ProductID: 3, Quantity: 2, UnitPrice: 20000, LineTotal: 40000 },
      { PurchaseItemID: 3, PurchaseID: 3, ProductID: 5, Quantity: 2, UnitPrice: 15000, LineTotal: 30000 },
      { PurchaseItemID: 4, PurchaseID: 4, ProductID: 1, Quantity: 2, UnitPrice: 42500, LineTotal: 85000 }
    ];

    this.users = [
      { UserID: 1, EmployeeID: null, Username: 'admin', PasswordHash: ADMIN_PASSWORD_HASH, UserRole: 'Super Admin', DepartmentID: null, IsActive: 1 },
      { UserID: 2, EmployeeID: 6, Username: 'ramesh.sales', PasswordHash: DEFAULT_PASSWORD_HASH, UserRole: 'Employee', DepartmentID: 2, IsActive: 1 },
      { UserID: 3, EmployeeID: 5, Username: 'vikram.manager', PasswordHash: DEFAULT_PASSWORD_HASH, UserRole: 'Department Manager', DepartmentID: 2, IsActive: 1 },
      { UserID: 4, EmployeeID: 13, Username: 'anita.hr', PasswordHash: DEFAULT_PASSWORD_HASH, UserRole: 'Department Manager', DepartmentID: 4, IsActive: 1 },
      { UserID: 5, EmployeeID: 16, Username: 'deepa.accounts', PasswordHash: DEFAULT_PASSWORD_HASH, UserRole: 'Department Manager', DepartmentID: 5, IsActive: 1 },
      { UserID: 6, EmployeeID: 1, Username: 'priya.it', PasswordHash: DEFAULT_PASSWORD_HASH, UserRole: 'Department Manager', DepartmentID: 1, IsActive: 1 }
    ];

    this.tasks = [
      { TaskID: 1, Title: 'Quarterly Warehouse Inventory Audit', Description: 'Physical verification of hardware in central hub', DepartmentID: 6, AssignedToEmployeeID: 20, DueDate: getRelativeDate(3), Priority: 'High', Status: 'Pending' },
      { TaskID: 2, Title: 'Optimize Supply Chain Dispatch Routes', Description: 'Review fleet dispatch schedules to minimize transit delays by 15%', DepartmentID: 6, AssignedToEmployeeID: 19, DueDate: getRelativeDate(7), Priority: 'Medium', Status: 'In Progress' },
      { TaskID: 3, Title: 'Upgrade Database Server Security Patches', Description: 'Deploy latest cumulative updates to SQL cluster', DepartmentID: 1, AssignedToEmployeeID: 2, DueDate: getRelativeDate(2), Priority: 'Critical', Status: 'Pending' },
      { TaskID: 4, Title: 'Q4 Sales Pipeline Review and Target Allocation', Description: 'Finalize regional target allocations for enterprise product line', DepartmentID: 2, AssignedToEmployeeID: 6, DueDate: getRelativeDate(5), Priority: 'High', Status: 'In Progress' },
      { TaskID: 5, Title: 'Complete Annual Employee Appraisal Cycle', Description: 'Collect manager performance reviews for 1,000+ employees', DepartmentID: 4, AssignedToEmployeeID: 13, DueDate: getRelativeDate(10), Priority: 'High', Status: 'Pending' },
      { TaskID: 6, Title: 'Monthly GST & Tax Compliance Filing', Description: 'Reconcile purchase ITC with GSTR-2B and complete tax filing', DepartmentID: 5, AssignedToEmployeeID: 17, DueDate: getRelativeDate(4), Priority: 'Critical', Status: 'Completed' }
    ];

    this.conversations = [];
    this.messages = [];
  }

  // Simulated Stored Procedures & Queries
  executeProc(procName, params = {}) {
    const today = getTodayDate();
    const currentMonth = today.slice(0, 7);

    if (procName === 'sp_GetEmployeeSales') {
      const empName = params.EmployeeName ? String(params.EmployeeName).toLowerCase() : null;
      const empId = params.EmployeeID ? Number(params.EmployeeID) : null;
      const start = params.StartDate || today;
      const end = params.EndDate || today;

      const results = this.sales
        .filter(s => {
          if (empId && s.EmployeeID !== empId) return false;
          if (empName) {
            const emp = this.employees.find(e => e.EmployeeID === s.EmployeeID);
            if (!emp || !emp.EmployeeName.toLowerCase().includes(empName)) return false;
          }
          return s.SaleDate >= start && s.SaleDate <= end;
        })
        .map(s => {
          const emp = this.employees.find(e => e.EmployeeID === s.EmployeeID);
          const cust = this.customers.find(c => c.CustomerID === s.CustomerID);
          return {
            SaleID: s.SaleID,
            InvoiceNumber: s.InvoiceNumber,
            EmployeeName: emp ? emp.EmployeeName : 'Unknown',
            CustomerName: cust ? cust.CustomerName : 'Unknown',
            SaleDate: s.SaleDate,
            TotalAmount: s.TotalAmount,
            SaleStatus: s.SaleStatus,
            PaymentStatus: s.PaymentStatus
          };
        });

      return { recordset: results, recordsets: [results] };
    }

    if (procName === 'sp_GetInvoiceDetails') {
      const invNum = params.InvoiceNumber;
      const sale = this.sales.find(s => s.InvoiceNumber === invNum);
      if (!sale) return { recordset: [], recordsets: [[], []] };

      const emp = this.employees.find(e => e.EmployeeID === sale.EmployeeID);
      const dept = emp ? this.departments.find(d => d.DepartmentID === emp.DepartmentID) : null;
      const cust = this.customers.find(c => c.CustomerID === sale.CustomerID);

      const header = [{
        SaleID: sale.SaleID,
        InvoiceNumber: sale.InvoiceNumber,
        SaleDate: sale.SaleDate,
        SubTotal: sale.SubTotal,
        TaxAmount: sale.TaxAmount,
        DiscountAmount: sale.DiscountAmount,
        TotalAmount: sale.TotalAmount,
        SaleStatus: sale.SaleStatus,
        PaymentStatus: sale.PaymentStatus,
        Notes: sale.Notes,
        EmployeeID: emp ? emp.EmployeeID : null,
        EmployeeName: emp ? emp.EmployeeName : 'Unknown',
        DepartmentName: dept ? dept.DepartmentName : 'Unknown',
        CustomerID: cust ? cust.CustomerID : null,
        CustomerName: cust ? cust.CustomerName : 'Unknown',
        CustomerEmail: cust ? cust.Email : null,
        CustomerPhone: cust ? cust.Phone : null,
        CustomerAddress: cust ? cust.Address : null
      }];

      const items = this.saleItems
        .filter(si => si.SaleID === sale.SaleID)
        .map(si => {
          const prod = this.products.find(p => p.ProductID === si.ProductID);
          return {
            SaleItemID: si.SaleItemID,
            ProductID: si.ProductID,
            ProductCode: prod ? prod.ProductCode : 'PROD-N/A',
            ProductName: prod ? prod.ProductName : 'Item',
            Category: prod ? prod.Category : 'General',
            Quantity: si.Quantity,
            UnitPrice: si.UnitPrice,
            LineTotal: si.LineTotal
          };
        });

      return { recordset: header, recordsets: [header, items] };
    }

    if (procName === 'sp_GetDashboardSummary') {
      const todaySales = this.sales
        .filter(s => s.SaleDate === today && s.SaleStatus === 'Completed')
        .reduce((sum, s) => sum + s.TotalAmount, 0);

      const monthlySales = this.sales
        .filter(s => s.SaleDate.startsWith(currentMonth) && s.SaleStatus === 'Completed')
        .reduce((sum, s) => sum + s.TotalAmount, 0);

      const monthlyPurchase = this.purchases
        .filter(p => p.PurchaseDate.startsWith(currentMonth) && p.PurchaseStatus === 'Completed')
        .reduce((sum, p) => sum + p.TotalAmount, 0);

      const pendingTasks = this.tasks.filter(t => t.Status === 'Pending' || t.Status === 'In Progress').length;

      const summary = [{
        TotalEmployees: this.employees.filter(e => e.EmployeeStatus === 'Active').length,
        TotalDepartments: this.departments.filter(d => d.IsActive === 1).length,
        TodaySales: todaySales,
        MonthlySales: monthlySales,
        MonthlyPurchase: monthlyPurchase,
        PendingTasks: pendingTasks
      }];

      return { recordset: summary, recordsets: [summary] };
    }

    if (procName === 'sp_GetDepartmentEmployeeCount') {
      const counts = this.departments.map(dept => {
        const mgr = this.employees.find(e => e.EmployeeID === dept.ManagerEmployeeID);
        const deptEmps = this.employees.filter(e => e.DepartmentID === dept.DepartmentID && e.EmployeeStatus === 'Active');
        const payroll = deptEmps.reduce((sum, e) => sum + (e.Salary || 0), 0);
        return {
          DepartmentID: dept.DepartmentID,
          DepartmentName: dept.DepartmentName,
          ManagerName: mgr ? mgr.EmployeeName : 'Not Assigned',
          ActiveEmployeeCount: deptEmps.length,
          TotalMonthlyPayroll: payroll
        };
      }).sort((a, b) => b.ActiveEmployeeCount - a.ActiveEmployeeCount);

      return { recordset: counts, recordsets: [counts] };
    }

    if (procName === 'sp_GetFinancialSummary') {
      const rev = this.sales
        .filter(s => s.SaleDate.startsWith(currentMonth) && s.SaleStatus === 'Completed')
        .reduce((sum, s) => sum + s.TotalAmount, 0);

      const exp = this.purchases
        .filter(p => p.PurchaseDate.startsWith(currentMonth) && p.PurchaseStatus === 'Completed')
        .reduce((sum, p) => sum + p.TotalAmount, 0);

      const pendingRec = this.sales
        .filter(s => s.PaymentStatus === 'Pending')
        .reduce((sum, s) => sum + s.TotalAmount, 0);

      const pendingPay = this.purchases
        .filter(p => p.PaymentStatus === 'Pending')
        .reduce((sum, p) => sum + p.TotalAmount, 0);

      const fin = [{
        TotalRevenue: rev,
        TotalExpenses: exp,
        NetProfit: rev - exp,
        PendingReceivables: pendingRec,
        PendingPayables: pendingPay,
        StartDate: `${currentMonth}-01`,
        EndDate: today
      }];

      return { recordset: fin, recordsets: [fin] };
    }

    return { recordset: [], recordsets: [[]] };
  }

  query(sqlText, params = {}) {
    const text = sqlText.toLowerCase();

    // Insert operational task
    if (text.includes('insert into [dbo].[tasks]') || text.includes('insert into tasks')) {
      const nextId = this.tasks.reduce((max, t) => Math.max(max, t.TaskID), 0) + 1;
      const newTask = {
        TaskID: nextId,
        Title: params.title || 'Untitled Task',
        Description: params.description || null,
        DepartmentID: Number(params.deptId),
        AssignedToEmployeeID: params.assignedId ? Number(params.assignedId) : null,
        DueDate: params.dueDate || getRelativeDate(3),
        Priority: params.priority || 'Medium',
        Status: 'Pending'
      };
      this.tasks.unshift(newTask);
      return [{ TaskID: nextId }];
    }

    // Update operational task status
    if (text.includes('update [dbo].[tasks]') || text.includes('update tasks')) {
      const taskId = Number(params.id);
      const task = this.tasks.find(t => t.TaskID === taskId);
      if (task && params.status) {
        task.Status = params.status;
      }
      return task ? [task] : [];
    }

    // Select all departments
    if (text.includes('from [dbo].[departments]') || text.includes('from departments')) {
      return this.departments.map(d => {
        const mgr = this.employees.find(e => e.EmployeeID === d.ManagerEmployeeID);
        const empCount = this.employees.filter(e => e.DepartmentID === d.DepartmentID && e.EmployeeStatus === 'Active').length;
        return { ...d, ManagerName: mgr ? mgr.EmployeeName : 'N/A', EmployeeCount: empCount };
      });
    }

    // Select employees
    if (text.includes('from [dbo].[employees]') || text.includes('from employees')) {
      if (text.includes('count(*)') || text.includes('totalemployees')) {
        const active = this.employees.filter(e => e.EmployeeStatus === 'Active').length;
        const inactive = this.employees.filter(e => e.EmployeeStatus !== 'Active').length;
        return [{
          TotalEmployees: this.employees.length,
          ActiveEmployees: active,
          InactiveEmployees: inactive
        }];
      }

      let filtered = [...this.employees];
      if (params.departmentName) {
        const dName = String(params.departmentName).toLowerCase().trim();
        const matchedDepts = this.departments.filter(d => d.DepartmentName.toLowerCase().includes(dName));
        const matchedDeptIds = matchedDepts.map(d => d.DepartmentID);
        filtered = filtered.filter(e => matchedDeptIds.includes(e.DepartmentID));
      }
      if (params.departmentId || params.deptId) {
        const dId = Number(params.departmentId || params.deptId);
        filtered = filtered.filter(e => e.DepartmentID === dId);
      }
      if (params.employeeId || params.id) {
        const eId = Number(params.employeeId || params.id);
        filtered = filtered.filter(e => e.EmployeeID === eId);
      }
      if (params.employeeName) {
        const searchName = String(params.employeeName).toLowerCase();
        filtered = filtered.filter(e => e.EmployeeName.toLowerCase().includes(searchName));
      }
      if (params.employeeCode) {
        filtered = filtered.filter(e => e.EmployeeCode === params.employeeCode);
      }
      return filtered.map(e => {
        const dept = this.departments.find(d => d.DepartmentID === e.DepartmentID);
        const mgr = dept ? this.employees.find(m => m.EmployeeID === dept.ManagerEmployeeID) : null;
        return {
          ...e,
          DepartmentName: dept ? dept.DepartmentName : 'Unknown',
          DepartmentManager: mgr ? mgr.EmployeeName : 'Not Assigned'
        };
      });
    }

    // Select users
    if (text.includes('from [dbo].[users]') || text.includes('from users')) {
      if (params.username) {
        const user = this.users.find(u => u.Username.toLowerCase() === params.username.toLowerCase());
        if (!user) return [];
        const emp = user.EmployeeID ? this.employees.find(e => e.EmployeeID === user.EmployeeID) : null;
        const dept = (user.DepartmentID || (emp ? emp.DepartmentID : null));
        const deptObj = dept ? this.departments.find(d => d.DepartmentID === dept) : null;
        return [{
          ...user,
          EmployeeName: emp ? emp.EmployeeName : 'System Admin',
          DepartmentName: deptObj ? deptObj.DepartmentName : 'All Departments'
        }];
      }
      return this.users.map(u => {
        const emp = u.EmployeeID ? this.employees.find(e => e.EmployeeID === u.EmployeeID) : null;
        return { ...u, EmployeeName: emp ? emp.EmployeeName : 'System Admin' };
      });
    }

    // Select sales aggregations or rows
    if (text.includes('from [dbo].[sales]') || text.includes('from sales')) {
      if (text.includes('count(saleid)') || text.includes('sum(totalamount)') || text.includes('totalsalesamount')) {
        const start = params.startDate || `${currentMonth}-01`;
        const end = params.endDate || today;
        const matching = this.sales.filter(s => s.SaleDate >= start && s.SaleDate <= end && s.SaleStatus === 'Completed');
        const sum = matching.reduce((acc, s) => acc + s.TotalAmount, 0);
        const avg = matching.length > 0 ? sum / matching.length : 0;
        return [{
          TotalInvoices: matching.length,
          TotalSalesAmount: sum,
          TotalRevenue: sum,
          Amount: sum,
          Invoices: matching.length,
          AverageTicketSize: avg,
          AverageOrderValue: avg
        }];
      }

      return this.sales.map(s => {
        const emp = this.employees.find(e => e.EmployeeID === s.EmployeeID);
        const cust = this.customers.find(c => c.CustomerID === s.CustomerID);
        return {
          ...s,
          EmployeeName: emp ? emp.EmployeeName : 'Unknown',
          CustomerName: cust ? cust.CustomerName : 'Unknown'
        };
      }).sort((a, b) => new Date(b.SaleDate) - new Date(a.SaleDate));
    }

    // Select purchase aggregations or rows
    if (text.includes('from [dbo].[purchase]') || text.includes('from purchase')) {
      if (text.includes('count(purchaseid)') || text.includes('sum(totalamount)') || text.includes('totalpurchaseamount')) {
        const start = params.startDate || `${currentMonth}-01`;
        const end = params.endDate || today;
        const matching = this.purchases.filter(p => p.PurchaseDate >= start && p.PurchaseDate <= end && p.PurchaseStatus === 'Completed');
        const sum = matching.reduce((acc, p) => acc + p.TotalAmount, 0);
        return [{
          TotalPurchases: matching.length,
          TotalPurchaseAmount: sum,
          TotalSpend: sum
        }];
      }

      return this.purchases.map(p => {
        const emp = this.employees.find(e => e.EmployeeID === p.EmployeeID);
        const ven = this.vendors.find(v => v.VendorID === p.VendorID);
        return {
          ...p,
          EmployeeName: emp ? emp.EmployeeName : 'Unknown',
          VendorName: ven ? ven.VendorName : 'Unknown'
        };
      }).sort((a, b) => new Date(b.PurchaseDate) - new Date(a.PurchaseDate));
    }

    // Select tasks
    if (text.includes('from [dbo].[tasks]') || text.includes('from tasks')) {
      return this.tasks.map(t => {
        const dept = this.departments.find(d => d.DepartmentID === t.DepartmentID);
        const emp = this.employees.find(e => e.EmployeeID === t.AssignedToEmployeeID);
        return {
          ...t,
          DepartmentName: dept ? dept.DepartmentName : 'Unknown',
          AssignedToName: emp ? emp.EmployeeName : 'Unassigned'
        };
      });
    }

    // Default fallback
    return [];
  }
}

export const seedStore = new InMemoryStore();
