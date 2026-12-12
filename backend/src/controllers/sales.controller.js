import { executeQuery, executeProcedure } from '../config/db.js';
import { resolveDateRange } from '../tools/dateUtils.js';

export const salesController = {
  // GET /api/sales
  getAll: async (req, res, next) => {
    try {
      const { range, startDate, endDate, employeeId, customerId, status } = req.query;

      let start = startDate;
      let end = endDate;
      if (range) {
        const resolved = resolveDateRange(range);
        start = resolved.startDate;
        end = resolved.endDate;
      }

      let query = `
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
          c.CustomerName
        FROM [dbo].[Sales] s
        INNER JOIN [dbo].[Employees] e ON s.EmployeeID = e.EmployeeID
        INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
        INNER JOIN [dbo].[Customers] c ON s.CustomerID = c.CustomerID
        WHERE 1=1
      `;
      const params = {};

      // RBAC check: standard employee can only see their own sales
      if (req.user?.role === 'Employee' && req.user?.employeeId) {
        query += ` AND s.EmployeeID = @ownEmpId`;
        params.ownEmpId = req.user.employeeId;
      } else if (employeeId) {
        query += ` AND s.EmployeeID = @empId`;
        params.empId = Number(employeeId);
      }

      if (start && end) {
        query += ` AND s.SaleDate BETWEEN @start AND @end`;
        params.start = start;
        params.end = end;
      }

      if (customerId) {
        query += ` AND s.CustomerID = @customerId`;
        params.customerId = Number(customerId);
      }

      if (status) {
        query += ` AND s.PaymentStatus = @status`;
        params.status = status;
      }

      query += ` ORDER BY s.SaleDate DESC, s.SaleID DESC`;

      const rows = await executeQuery(query, params);
      const totalAmount = rows.reduce((sum, r) => sum + Number(r.TotalAmount), 0);

      return res.json({
        success: true,
        count: rows.length,
        totalAmount,
        sales: rows
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/sales/invoice/:invoiceNumber
  getInvoiceDetails: async (req, res, next) => {
    try {
      const invoiceNumber = req.params.invoiceNumber;
      const result = await executeProcedure('sp_GetInvoiceDetails', {
        InvoiceNumber: invoiceNumber.trim()
      });

      const header = result.recordsets && result.recordsets[0] ? result.recordsets[0][0] : null;
      const items = result.recordsets && result.recordsets[1] ? result.recordsets[1] : [];

      if (!header) {
        return res.status(404).json({ success: false, message: 'Invoice not found.' });
      }

      return res.json({
        success: true,
        invoice: header,
        items
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/sales/employee/:employeeId
  getByEmployee: async (req, res, next) => {
    try {
      const empId = req.params.employeeId;
      const { range } = req.query;
      const resolved = resolveDateRange(range || 'this month');

      const result = await executeProcedure('sp_GetEmployeeSales', {
        EmployeeID: Number(empId),
        StartDate: resolved.startDate,
        EndDate: resolved.endDate
      });

      const records = result.recordset || [];
      const total = records.reduce((sum, r) => sum + Number(r.TotalAmount), 0);

      return res.json({
        success: true,
        count: records.length,
        totalAmount: total,
        dateRange: resolved.label,
        invoices: records
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/sales/summary
  getSummary: async (req, res, next) => {
    try {
      const { range = 'this month' } = req.query;
      const resolved = resolveDateRange(range);

      const rows = await executeQuery(`
        SELECT 
          COUNT(SaleID) AS TotalInvoices,
          ISNULL(SUM(TotalAmount), 0.00) AS TotalRevenue,
          ISNULL(AVG(TotalAmount), 0.00) AS AverageOrderValue
        FROM [dbo].[Sales]
        WHERE SaleDate BETWEEN @startDate AND @endDate AND SaleStatus = 'Completed'
      `, { startDate: resolved.startDate, endDate: resolved.endDate });

      const data = rows[0] || { TotalInvoices: 0, TotalRevenue: 0, AverageOrderValue: 0 };

      return res.json({
        success: true,
        dateRange: resolved.label,
        summary: {
          totalInvoices: data.TotalInvoices,
          totalRevenue: Number(data.TotalRevenue),
          averageOrderValue: Number(data.AverageOrderValue)
        }
      });
    } catch (err) {
      next(err);
    }
  }
};
