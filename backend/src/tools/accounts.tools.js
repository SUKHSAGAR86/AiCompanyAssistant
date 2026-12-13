import { executeQuery, executeProcedure } from '../config/db.js';
import { resolveDateRange } from './dateUtils.js';

export const accountsTools = {
  // 1. Get Financial Summary (Revenue vs Expense vs Net)
  getFinancialSummary: async ({ range = 'this month' } = {}) => {
    const dateRange = resolveDateRange(range);

    const result = await executeProcedure('sp_GetFinancialSummary', {
      StartDate: dateRange.startDate,
      EndDate: dateRange.endDate
    });

    const data = result.recordset && result.recordset[0] ? result.recordset[0] : {
      TotalRevenue: 0,
      TotalExpenses: 0,
      NetProfit: 0,
      PendingReceivables: 0,
      PendingPayables: 0
    };

    const rev = Number(data.TotalRevenue);
    const exp = Number(data.TotalExpenses);
    const net = Number(data.NetProfit);

    return {
      success: true,
      dateRange: dateRange.label,
      totalRevenue: rev,
      totalExpenses: exp,
      netProfit: net,
      pendingReceivables: Number(data.PendingReceivables),
      pendingPayables: Number(data.PendingPayables),
      summary: `${dateRange.label} ke liye company ka total revenue ₹${rev.toLocaleString('en-IN')}, expenses ₹${exp.toLocaleString('en-IN')} aur net operating margin ₹${net.toLocaleString('en-IN')} hai.`
    };
  },

  // 2. Get Pending Invoices & Receivables
  getPendingInvoices: async () => {
    const rows = await executeQuery(`
      SELECT 
        s.InvoiceNumber,
        s.SaleDate,
        c.CustomerName,
        e.EmployeeName AS SalesExecutive,
        s.TotalAmount,
        s.PaymentStatus
      FROM [dbo].[Sales] s
      INNER JOIN [dbo].[Customers] c ON s.CustomerID = c.CustomerID
      INNER JOIN [dbo].[Employees] e ON s.EmployeeID = e.EmployeeID
      WHERE s.PaymentStatus = 'Pending'
      ORDER BY s.SaleDate ASC
    `);

    const grandTotal = rows.reduce((sum, r) => sum + Number(r.TotalAmount), 0);

    return {
      success: true,
      pendingCount: rows.length,
      grandTotal,
      summary: `Kul ${rows.length} invoices pending hain jinki kul outstanding rashi ₹${grandTotal.toLocaleString('en-IN')} hai.`,
      records: rows.map(r => ({
        InvoiceNumber: r.InvoiceNumber,
        CustomerName: r.CustomerName,
        SalesExecutive: r.SalesExecutive,
        TotalAmount: Number(r.TotalAmount),
        SaleDate: String(r.SaleDate).slice(0, 10),
        PaymentStatus: r.PaymentStatus
      }))
    };
  },

  // 3. Monthly Financial Report
  getMonthlyFinancialReport: async () => {
    return accountsTools.getFinancialSummary({ range: 'this month' });
  }
};
