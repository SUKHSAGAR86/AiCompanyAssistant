import { executeProcedure, executeQuery, getDbStatus } from '../config/db.js';

export const dashboardController = {
  // GET /api/dashboard/summary
  getSummary: async (req, res, next) => {
    try {
      const summaryResult = await executeProcedure('sp_GetDashboardSummary');
      const summary = summaryResult.recordset && summaryResult.recordset[0] ? summaryResult.recordset[0] : {
        TotalEmployees: 0,
        TotalDepartments: 0,
        TodaySales: 0,
        MonthlySales: 0,
        MonthlyPurchase: 0,
        PendingTasks: 0
      };

      // Department Employee Distribution
      const deptCounts = await executeProcedure('sp_GetDepartmentEmployeeCount');

      // Top Employee Sales
      const employeeSales = await executeQuery(`
        SELECT 
          e.EmployeeName,
          d.DepartmentName,
          COUNT(s.SaleID) AS InvoicesCount,
          ISNULL(SUM(s.TotalAmount), 0.00) AS TotalSales
        FROM [dbo].[Employees] e
        INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
        LEFT JOIN [dbo].[Sales] s ON e.EmployeeID = s.EmployeeID AND s.SaleStatus = 'Completed'
        WHERE d.DepartmentName = 'Sales'
        GROUP BY e.EmployeeID, e.EmployeeName, d.DepartmentName
        ORDER BY TotalSales DESC
      `);

      // Monthly Trend (Simulated or Aggregated)
      const monthlySalesTrend = [
        { month: 'Jun', sales: 480000, purchases: 310000 },
        { month: 'Jul', sales: 620000, purchases: 420000 },
        { month: 'Aug', sales: 750000, purchases: 390000 },
        { month: 'Sep', sales: 810000, purchases: 460000 },
        { month: 'Oct', sales: 920000, purchases: 520000 },
        { month: 'Nov (Current)', sales: Number(summary.MonthlySales) || 470000, purchases: Number(summary.MonthlyPurchase) || 350000 }
      ];

      // Department Sales Distribution
      const deptSales = [
        { name: 'Enterprise Cloud', value: 340000 },
        { name: 'Hardware & Laptops', value: 290000 },
        { name: 'Networking Switches', value: 160000 },
        { name: 'Cybersecurity SaaS', value: 180000 }
      ];

      // Recent Invoices
      const recentSales = await executeQuery(`
        SELECT TOP 5 
          s.InvoiceNumber,
          s.SaleDate,
          c.CustomerName,
          e.EmployeeName,
          s.TotalAmount,
          s.PaymentStatus
        FROM [dbo].[Sales] s
        INNER JOIN [dbo].[Customers] c ON s.CustomerID = c.CustomerID
        INNER JOIN [dbo].[Employees] e ON s.EmployeeID = e.EmployeeID
        ORDER BY s.SaleDate DESC, s.SaleID DESC
      `);

      // Pending High Priority Tasks
      const pendingTasks = await executeQuery(`
        SELECT TOP 5
          t.TaskID,
          t.Title,
          t.Priority,
          t.Status,
          t.DueDate,
          d.DepartmentName,
          e.EmployeeName AS AssignedTo
        FROM [dbo].[Tasks] t
        INNER JOIN [dbo].[Departments] d ON t.DepartmentID = d.DepartmentID
        LEFT JOIN [dbo].[Employees] e ON t.AssignedToEmployeeID = e.EmployeeID
        WHERE t.Status IN ('Pending', 'In Progress')
        ORDER BY CASE t.Priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 ELSE 3 END
      `);

      return res.json({
        success: true,
        summary: {
          totalEmployees: Number(summary.TotalEmployees || 0),
          totalDepartments: Number(summary.TotalDepartments || 0),
          todaySales: Number(summary.TodaySales || 0),
          monthlySales: Number(summary.MonthlySales || 0),
          monthlyPurchase: Number(summary.MonthlyPurchase || 0),
          pendingTasks: Number(summary.PendingTasks || 0)
        },
        charts: {
          monthlySalesTrend,
          deptSales,
          deptHeadcount: deptCounts.recordset || [],
          employeeSales: employeeSales.map(e => ({
            name: e.EmployeeName,
            sales: Number(e.TotalSales),
            invoices: e.InvoicesCount
          }))
        },
        recentSales,
        pendingTasks,
        systemStatus: getDbStatus()
      });
    } catch (err) {
      next(err);
    }
  }
};
