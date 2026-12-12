import { executeQuery } from '../config/db.js';
import { resolveDateRange } from '../tools/dateUtils.js';

export const purchaseController = {
  // GET /api/purchases
  getAll: async (req, res, next) => {
    try {
      const { range, vendorId, status } = req.query;
      let start, end;
      if (range) {
        const resolved = resolveDateRange(range);
        start = resolved.startDate;
        end = resolved.endDate;
      }

      let query = `
        SELECT 
          p.PurchaseID,
          p.InvoiceNumber,
          p.PurchaseDate,
          p.SubTotal,
          p.TaxAmount,
          p.TotalAmount,
          p.PurchaseStatus,
          p.PaymentStatus,
          p.Notes,
          v.VendorID,
          v.VendorName,
          e.EmployeeID,
          e.EmployeeName AS BuyerName
        FROM [dbo].[Purchase] p
        INNER JOIN [dbo].[Vendors] v ON p.VendorID = v.VendorID
        INNER JOIN [dbo].[Employees] e ON p.EmployeeID = e.EmployeeID
        WHERE 1=1
      `;
      const params = {};

      if (start && end) {
        query += ` AND p.PurchaseDate BETWEEN @start AND @end`;
        params.start = start;
        params.end = end;
      }

      if (vendorId) {
        query += ` AND p.VendorID = @vendorId`;
        params.vendorId = Number(vendorId);
      }

      if (status) {
        query += ` AND p.PurchaseStatus = @status`;
        params.status = status;
      }

      query += ` ORDER BY p.PurchaseDate DESC, p.PurchaseID DESC`;

      const rows = await executeQuery(query, params);
      const grandTotal = rows.reduce((sum, r) => sum + Number(r.TotalAmount), 0);

      return res.json({
        success: true,
        count: rows.length,
        grandTotal,
        purchases: rows
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/purchases/summary
  getSummary: async (req, res, next) => {
    try {
      const { range = 'this month' } = req.query;
      const resolved = resolveDateRange(range);

      const rows = await executeQuery(`
        SELECT 
          COUNT(PurchaseID) AS TotalPurchases,
          ISNULL(SUM(TotalAmount), 0.00) AS TotalSpend
        FROM [dbo].[Purchase]
        WHERE PurchaseDate BETWEEN @startDate AND @endDate AND PurchaseStatus = 'Completed'
      `, { startDate: resolved.startDate, endDate: resolved.endDate });

      const data = rows[0] || { TotalPurchases: 0, TotalSpend: 0 };

      return res.json({
        success: true,
        dateRange: resolved.label,
        summary: {
          totalPurchases: data.TotalPurchases,
          totalSpend: Number(data.TotalSpend)
        }
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/purchases/vendors
  getVendors: async (req, res, next) => {
    try {
      const rows = await executeQuery(`
        SELECT 
          v.VendorID,
          v.VendorName,
          v.ContactPerson,
          v.Email,
          v.Phone,
          v.City,
          COUNT(p.PurchaseID) AS TotalOrders,
          ISNULL(SUM(p.TotalAmount), 0.00) AS TotalPurchased
        FROM [dbo].[Vendors] v
        LEFT JOIN [dbo].[Purchase] p ON v.VendorID = p.VendorID
        GROUP BY v.VendorID, v.VendorName, v.ContactPerson, v.Email, v.Phone, v.City
        ORDER BY TotalPurchased DESC
      `);

      return res.json({
        success: true,
        count: rows.length,
        vendors: rows
      });
    } catch (err) {
      next(err);
    }
  }
};
