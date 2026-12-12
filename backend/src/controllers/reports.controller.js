import { executeQuery, executeProcedure } from '../config/db.js';
import { resolveDateRange } from '../tools/dateUtils.js';

export const reportsController = {
  // GET /api/reports/monthly-sales
  getMonthlySales: async (req, res, next) => {
    try {
      const thisMonth = resolveDateRange('this month');
      const lastMonth = resolveDateRange('last month');

      const thisMonthRows = await executeQuery(`
        SELECT ISNULL(SUM(TotalAmount), 0.00) AS Amount, COUNT(*) AS Invoices
        FROM [dbo].[Sales]
        WHERE SaleDate BETWEEN @startDate AND @endDate AND SaleStatus = 'Completed'
      `, { startDate: thisMonth.startDate, endDate: thisMonth.endDate });

      const lastMonthRows = await executeQuery(`
        SELECT ISNULL(SUM(TotalAmount), 0.00) AS Amount, COUNT(*) AS Invoices
        FROM [dbo].[Sales]
        WHERE SaleDate BETWEEN @startDate AND @endDate AND SaleStatus = 'Completed'
      `, { startDate: lastMonth.startDate, endDate: lastMonth.endDate });

      const currentTotal = Number(thisMonthRows[0]?.Amount || 0);
      const lastTotal = Number(lastMonthRows[0]?.Amount || 0);
      const diff = currentTotal - lastTotal;
      const percentage = lastTotal > 0 ? ((diff / lastTotal) * 100).toFixed(1) : '100.0';

      return res.json({
        success: true,
        reportName: 'Monthly Sales Comparative Analysis',
        currentMonth: {
          period: thisMonth.label,
          total: currentTotal,
          invoices: thisMonthRows[0]?.Invoices || 0
        },
        lastMonth: {
          period: lastMonth.label,
          total: lastTotal,
          invoices: lastMonthRows[0]?.Invoices || 0
        },
        variance: {
          amount: diff,
          percentage: `${percentage}%`,
          trend: diff >= 0 ? 'growth' : 'decline'
        }
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/reports/department-sales
  getDepartmentSales: async (req, res, next) => {
    try {
      const { range = 'this month' } = req.query;
      const resolved = resolveDateRange(range);

      const rows = await executeQuery(`
        SELECT 
          d.DepartmentID,
          d.DepartmentName,
          COUNT(s.SaleID) AS TotalInvoices,
          ISNULL(SUM(s.TotalAmount), 0.00) AS Revenue
        FROM [dbo].[Departments] d
        INNER JOIN [dbo].[Employees] e ON d.DepartmentID = e.DepartmentID
        INNER JOIN [dbo].[Sales] s ON e.EmployeeID = s.EmployeeID
        WHERE s.SaleDate BETWEEN @startDate AND @endDate AND s.SaleStatus = 'Completed'
        GROUP BY d.DepartmentID, d.DepartmentName
        ORDER BY Revenue DESC
      `, { startDate: resolved.startDate, endDate: resolved.endDate });

      const grandTotal = rows.reduce((sum, r) => sum + Number(r.Revenue), 0);

      return res.json({
        success: true,
        dateRange: resolved.label,
        grandTotal,
        departments: rows.map(r => ({
          DepartmentName: r.DepartmentName,
          TotalInvoices: r.TotalInvoices,
          Revenue: Number(r.Revenue),
          Contribution: grandTotal > 0 ? ((Number(r.Revenue) / grandTotal) * 100).toFixed(1) + '%' : '0%'
        }))
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/reports/financial
  getFinancialSummary: async (req, res, next) => {
    try {
      const { range = 'this month' } = req.query;
      const resolved = resolveDateRange(range);

      const result = await executeProcedure('sp_GetFinancialSummary', {
        StartDate: resolved.startDate,
        EndDate: resolved.endDate
      });

      const data = result.recordset && result.recordset[0] ? result.recordset[0] : {
        TotalRevenue: 0,
        TotalExpenses: 0,
        NetProfit: 0,
        PendingReceivables: 0,
        PendingPayables: 0
      };

      return res.json({
        success: true,
        dateRange: resolved.label,
        summary: {
          totalRevenue: Number(data.TotalRevenue),
          totalExpenses: Number(data.TotalExpenses),
          netProfit: Number(data.NetProfit),
          pendingReceivables: Number(data.PendingReceivables),
          pendingPayables: Number(data.PendingPayables)
        }
      });
    } catch (err) {
      next(err);
    }
  }
};
