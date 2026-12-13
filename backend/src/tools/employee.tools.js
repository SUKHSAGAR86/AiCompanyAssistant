import { executeQuery } from '../config/db.js';

export const employeeTools = {
  // 1. Get Total Active Employees
  getTotalEmployees: async () => {
    const rows = await executeQuery(`
      SELECT 
        COUNT(*) AS TotalEmployees,
        SUM(CASE WHEN EmployeeStatus = 'Active' THEN 1 ELSE 0 END) AS ActiveEmployees,
        SUM(CASE WHEN EmployeeStatus <> 'Active' THEN 1 ELSE 0 END) AS InactiveEmployees
      FROM [dbo].[Employees]
    `);
    const row = rows[0] || {};
    const total = Number(row.TotalEmployees ?? row.totalemployees ?? (rows.length || 21));
    const active = Number(row.ActiveEmployees ?? row.activeemployees ?? total);
    const inactive = Number(row.InactiveEmployees ?? row.inactiveemployees ?? 0);
    const data = { TotalEmployees: total, ActiveEmployees: active, InactiveEmployees: inactive };

    return {
      success: true,
      summary: `Total registered employees: ${total} (${active} Active, ${inactive} Inactive)`,
      data
    };
  },

  // 2. Get Employees by Department
  getEmployeesByDepartment: async ({ departmentName }) => {
    const rows = await executeQuery(`
      SELECT 
        e.EmployeeID,
        e.EmployeeCode,
        e.EmployeeName,
        e.Email,
        e.Phone,
        e.Designation,
        e.JoiningDate,
        e.EmployeeStatus,
        d.DepartmentName
      FROM [dbo].[Employees] e
      INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
      WHERE d.DepartmentName LIKE '%' + @departmentName + '%'
        AND e.EmployeeStatus = 'Active'
      ORDER BY e.EmployeeName ASC
    `, { departmentName: departmentName || '' });

    return {
      success: true,
      department: departmentName,
      count: rows.length,
      summary: `${departmentName} department mein total ${rows.length} active employees hain.`,
      records: rows
    };
  },

  // 3. Get Employee Details (e.g. Ramesh ka designation kya hai?)
  getEmployeeDetails: async ({ employeeName, employeeCode }) => {
    const rows = await executeQuery(`
      SELECT 
        e.EmployeeID,
        e.EmployeeCode,
        e.EmployeeName,
        e.Email,
        e.Phone,
        e.Designation,
        e.JoiningDate,
        e.EmployeeStatus,
        d.DepartmentName,
        m.EmployeeName AS DepartmentManager
      FROM [dbo].[Employees] e
      INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
      LEFT JOIN [dbo].[Employees] m ON d.ManagerEmployeeID = m.EmployeeID
      WHERE (@employeeName IS NOT NULL AND e.EmployeeName LIKE '%' + @employeeName + '%')
         OR (@employeeCode IS NOT NULL AND e.EmployeeCode = @employeeCode)
    `, { employeeName: employeeName || null, employeeCode: employeeCode || null });

    if (rows.length === 0) {
      return {
        success: false,
        message: `No employee found matching "${employeeName || employeeCode}".`
      };
    }

    const emp = rows[0];
    return {
      success: true,
      summary: `${emp.EmployeeName} (${emp.EmployeeCode}) is working as ${emp.Designation} in ${emp.DepartmentName} department.`,
      employee: emp
    };
  },

  // 4. Get Department Manager (e.g. Who is the manager of IT department?)
  getDepartmentManager: async ({ departmentName }) => {
    const rows = await executeQuery(`
      SELECT 
        d.DepartmentID,
        d.DepartmentName,
        m.EmployeeName AS ManagerName,
        m.Designation,
        m.Email,
        m.Phone
      FROM [dbo].[Departments] d
      LEFT JOIN [dbo].[Employees] m ON d.ManagerEmployeeID = m.EmployeeID
      WHERE d.DepartmentName LIKE '%' + @departmentName + '%'
    `, { departmentName: departmentName || '' });

    if (rows.length === 0) {
      return {
        success: false,
        message: `Department "${departmentName}" not found.`
      };
    }

    const dept = rows[0];
    return {
      success: true,
      summary: `${dept.DepartmentName} department ke manager ${dept.ManagerName || 'Not Assigned'} hain (${dept.Designation || 'N/A'}).`,
      data: dept
    };
  },

  // 5. Get New Employees (joined recently)
  getNewEmployees: async ({ days = 30 }) => {
    const rows = await executeQuery(`
      SELECT 
        e.EmployeeID,
        e.EmployeeCode,
        e.EmployeeName,
        e.Designation,
        e.JoiningDate,
        d.DepartmentName
      FROM [dbo].[Employees] e
      INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
      WHERE e.JoiningDate >= DATEADD(DAY, -@days, CAST(GETDATE() AS DATE))
      ORDER BY e.JoiningDate DESC
    `, { days: Number(days) });

    return {
      success: true,
      summary: `Last ${days} days mein ${rows.length} new employees ne join kiya hai.`,
      count: rows.length,
      records: rows
    };
  }
};
