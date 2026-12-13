import { executeQuery } from '../config/db.js';
import { resolveDateRange } from './dateUtils.js';

export const purchaseTools = {
  // 1. Get Monthly Purchase
  getMonthlyPurchase: async ({ range = 'this month', startDate, endDate } = {}) => {
    const dateRange = resolveDateRange(range, startDate, endDate);

    const rows = await executeQuery(`
      SELECT 
        COUNT(PurchaseID) AS TotalPurchases,
        ISNULL(SUM(TotalAmount), 0.00) AS TotalPurchaseAmount
      FROM [dbo].[Purchase]
      WHERE PurchaseDate BETWEEN @startDate AND @endDate
        AND PurchaseStatus = 'Completed'
    `, {
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    });

    const data = rows[0] || { TotalPurchases: 0, TotalPurchaseAmount: 0 };
    const amount = Number(data.TotalPurchaseAmount);

    return {
      success: true,
      dateRange: dateRange.label,
      totalPurchaseAmount: amount,
      totalPurchases: data.TotalPurchases,
      summary: `${dateRange.label} ke dauraan company ne total ₹${amount.toLocaleString('en-IN')} ka procurement kiya hai (${data.TotalPurchases} POs).`
    };
  },

  // 2. Get Vendor-wise Purchases
  getVendorWisePurchase: async ({ range = 'this month' } = {}) => {
    const dateRange = resolveDateRange(range);

    const rows = await executeQuery(`
      SELECT 
        v.VendorID,
        v.VendorName,
        COUNT(p.PurchaseID) AS TotalOrders,
        ISNULL(SUM(p.TotalAmount), 0.00) AS TotalAmount
      FROM [dbo].[Vendors] v
      INNER JOIN [dbo].[Purchase] p ON v.VendorID = p.VendorID
      WHERE p.PurchaseDate BETWEEN @startDate AND @endDate
        AND p.PurchaseStatus = 'Completed'
      GROUP BY v.VendorID, v.VendorName
      ORDER BY TotalAmount DESC
    `, {
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    });

    const grandTotal = rows.reduce((sum, r) => sum + Number(r.TotalAmount), 0);

    return {
      success: true,
      dateRange: dateRange.label,
      grandTotal,
      summary: `${dateRange.label} mein vendor-wise kul procurement ₹${grandTotal.toLocaleString('en-IN')} hai.`,
      records: rows.map(r => ({
        VendorName: r.VendorName,
        TotalOrders: r.TotalOrders,
        TotalAmount: Number(r.TotalAmount)
      }))
    };
  },

  // 3. Get Purchase Details (e.g. Aaj Purchase department ne kya-kya purchase kiya?)
  getPurchaseDetails: async ({ range = 'today', invoiceNumber } = {}) => {
    const dateRange = resolveDateRange(range);

    let queryText = `
      SELECT 
        p.PurchaseID,
        p.InvoiceNumber,
        p.PurchaseDate,
        p.TotalAmount,
        p.PurchaseStatus,
        p.PaymentStatus,
        v.VendorName,
        e.EmployeeName AS BuyerName,
        pr.ProductName,
        pi.Quantity,
        pi.UnitPrice,
        pi.LineTotal
      FROM [dbo].[Purchase] p
      INNER JOIN [dbo].[Vendors] v ON p.VendorID = v.VendorID
      INNER JOIN [dbo].[Employees] e ON p.EmployeeID = e.EmployeeID
      LEFT JOIN [dbo].[PurchaseItems] pi ON p.PurchaseID = pi.PurchaseID
      LEFT JOIN [dbo].[Products] pr ON pi.ProductID = pr.ProductID
      WHERE 1=1
    `;

    const params = {};

    if (invoiceNumber) {
      queryText += ` AND p.InvoiceNumber = @invoiceNumber`;
      params.invoiceNumber = invoiceNumber.trim();
    } else {
      queryText += ` AND p.PurchaseDate BETWEEN @startDate AND @endDate`;
      params.startDate = dateRange.startDate;
      params.endDate = dateRange.endDate;
    }

    queryText += ` ORDER BY p.PurchaseDate DESC, p.PurchaseID DESC`;

    const rows = await executeQuery(queryText, params);

    if (rows.length === 0) {
      return {
        success: true,
        summary: `${dateRange.label} ke dauraan koi naya purchase record nahi mila.`,
        records: []
      };
    }

    const grandTotal = rows.reduce((sum, r) => sum + Number(r.LineTotal || r.TotalAmount || 0), 0);

    return {
      success: true,
      dateRange: dateRange.label,
      grandTotal,
      summary: `Purchase department ne ${dateRange.label.toLowerCase()} total ₹${grandTotal.toLocaleString('en-IN')} ka saman kharida hai.`,
      records: rows.map(r => ({
        InvoiceNumber: r.InvoiceNumber,
        VendorName: r.VendorName,
        ProductName: r.ProductName || 'General Material',
        Quantity: r.Quantity || 1,
        UnitPrice: Number(r.UnitPrice || r.TotalAmount),
        LineTotal: Number(r.LineTotal || r.TotalAmount),
        BuyerName: r.BuyerName,
        PurchaseDate: String(r.PurchaseDate).slice(0, 10)
      }))
    };
  }
};
