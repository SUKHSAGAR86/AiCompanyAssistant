import { executeQuery, executeProcedure } from '../config/db.js';
import { resolveDateRange } from './dateUtils.js';

export const hrTools = {
  // 1. Employee Joining Report
  getEmployeeJoiningReport: async ({ range = 'this month', days = null } = {}) => {
    let startDate;
    let endDate;
    let label;

    if (days) {
      const now = new Date();
      const past = new Date();
      past.setDate(past.getDate() - Number(days));
      startDate = past.toISOString().split('T')[0];
      endDate = now.toISOString().split('T')[0];
      label = `Last ${days} Days`;
    } else {
      const resolved = resolveDateRange(range);
      startDate = resolved.startDate;
      endDate = resolved.endDate;
      label = resolved.label;
    }

    const rows = await executeQuery(`
      SELECT 
        e.EmployeeID,
        e.EmployeeCode,
        e.EmployeeName,
        e.Designation,
        e.JoiningDate,
        e.EmployeeStatus,
        d.DepartmentName
      FROM [dbo].[Employees] e
      INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
      WHERE e.JoiningDate BETWEEN @startDate AND @endDate
      ORDER BY e.JoiningDate DESC
    `, { startDate, endDate });

    return {
      success: true,
      dateRange: label,
      count: rows.length,
      summary: `${label} mein total ${rows.length} naye employees ne company join kiya hai.`,
      records: rows.map(r => ({
        EmployeeCode: r.EmployeeCode,
        EmployeeName: r.EmployeeName,
        Designation: r.Designation,
        DepartmentName: r.DepartmentName,
        JoiningDate: String(r.JoiningDate).slice(0, 10),
        Status: r.EmployeeStatus
      }))
    };
  },

  // 2. Department-wise Employee Count & Payroll Distribution
  getDepartmentEmployeeCount: async () => {
    const result = await executeProcedure('sp_GetDepartmentEmployeeCount');
    const records = result.recordset || [];

    const totalActive = records.reduce((sum, r) => sum + Number(r.ActiveEmployeeCount), 0);

    return {
      success: true,
      totalActiveEmployees: totalActive,
      summary: `Company ke ${records.length} departments mein kul milakar ${totalActive} active employees karyarat hain.`,
      records: records.map(r => ({
        DepartmentName: r.DepartmentName,
        ManagerName: r.ManagerName || 'Unassigned',
        ActiveEmployeeCount: Number(r.ActiveEmployeeCount),
        TotalMonthlyPayroll: Number(r.TotalMonthlyPayroll)
      }))
    };
  },

  // 3. Employee Status Report (Active, Inactive, On Leave)
  getEmployeeStatusReport: async () => {
    const rows = await executeQuery(`
      SELECT 
        EmployeeStatus,
        COUNT(*) AS EmployeeCount,
        ROUND(CAST(COUNT(*) AS FLOAT) * 100.0 / (SELECT COUNT(*) FROM [dbo].[Employees]), 1) AS Percentage
      FROM [dbo].[Employees]
      GROUP BY EmployeeStatus
    `);

    return {
      success: true,
      summary: 'Company employee status report across all operational units.',
      records: rows.map(r => ({
        Status: r.EmployeeStatus,
        EmployeeCount: Number(r.EmployeeCount),
        Percentage: `${r.Percentage}%`
      }))
    };
  }
};
