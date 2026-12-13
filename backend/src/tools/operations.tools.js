import { executeQuery } from '../config/db.js';

export const operationsTools = {
  // 1. Get Pending Tasks (Show pending tasks)
  getPendingTasks: async ({ departmentName } = {}) => {
    let queryText = `
      SELECT 
        t.TaskID,
        t.Title,
        t.Description,
        t.DueDate,
        t.Priority,
        t.Status,
        d.DepartmentName,
        e.EmployeeName AS AssignedTo
      FROM [dbo].[Tasks] t
      INNER JOIN [dbo].[Departments] d ON t.DepartmentID = d.DepartmentID
      LEFT JOIN [dbo].[Employees] e ON t.AssignedToEmployeeID = e.EmployeeID
      WHERE t.Status IN ('Pending', 'In Progress')
    `;

    const params = {};
    if (departmentName) {
      queryText += ` AND d.DepartmentName LIKE '%' + @deptName + '%'`;
      params.deptName = departmentName;
    }

    queryText += ` ORDER BY CASE t.Priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 WHEN 'Medium' THEN 3 ELSE 4 END, t.DueDate ASC`;

    const rows = await executeQuery(queryText, params);

    return {
      success: true,
      department: departmentName || 'All Departments',
      pendingCount: rows.length,
      summary: departmentName 
        ? `${departmentName} department mein ${rows.length} pending/in-progress tasks hain.`
        : `Company mein kul ${rows.length} pending ya in-progress tasks hain.`,
      records: rows.map(r => ({
        TaskID: r.TaskID,
        Title: r.Title,
        DepartmentName: r.DepartmentName,
        AssignedTo: r.AssignedTo || 'Unassigned',
        Priority: r.Priority,
        Status: r.Status,
        DueDate: String(r.DueDate).slice(0, 10)
      }))
    };
  },

  // 2. Get Completed Tasks (Show today's operational activities)
  getCompletedTasks: async ({ departmentName } = {}) => {
    let queryText = `
      SELECT 
        t.TaskID,
        t.Title,
        t.Description,
        t.DueDate,
        t.Priority,
        t.Status,
        d.DepartmentName,
        e.EmployeeName AS AssignedTo
      FROM [dbo].[Tasks] t
      INNER JOIN [dbo].[Departments] d ON t.DepartmentID = d.DepartmentID
      LEFT JOIN [dbo].[Employees] e ON t.AssignedToEmployeeID = e.EmployeeID
      WHERE t.Status = 'Completed'
    `;

    const params = {};
    if (departmentName) {
      queryText += ` AND d.DepartmentName LIKE '%' + @deptName + '%'`;
      params.deptName = departmentName;
    }

    queryText += ` ORDER BY t.DueDate DESC`;

    const rows = await executeQuery(queryText, params);

    return {
      success: true,
      completedCount: rows.length,
      summary: `Kul ${rows.length} tasks safaltapoorvak complete ho chuke hain.`,
      records: rows.map(r => ({
        TaskID: r.TaskID,
        Title: r.Title,
        DepartmentName: r.DepartmentName,
        AssignedTo: r.AssignedTo || 'Unassigned',
        Priority: r.Priority,
        Status: r.Status,
        DueDate: String(r.DueDate).slice(0, 10)
      }))
    };
  },

  // 3. Department-wise Task Status Report
  getDepartmentTaskReport: async () => {
    const rows = await executeQuery(`
      SELECT 
        d.DepartmentName,
        COUNT(t.TaskID) AS TotalTasks,
        SUM(CASE WHEN t.Status = 'Completed' THEN 1 ELSE 0 END) AS CompletedTasks,
        SUM(CASE WHEN t.Status = 'In Progress' THEN 1 ELSE 0 END) AS InProgressTasks,
        SUM(CASE WHEN t.Status = 'Pending' THEN 1 ELSE 0 END) AS PendingTasks
      FROM [dbo].[Departments] d
      LEFT JOIN [dbo].[Tasks] t ON d.DepartmentID = t.DepartmentID
      GROUP BY d.DepartmentName
      ORDER BY TotalTasks DESC
    `);

    return {
      success: true,
      summary: 'Department-wise operational task allocation and completion report.',
      records: rows.map(r => ({
        DepartmentName: r.DepartmentName,
        TotalTasks: Number(r.TotalTasks || 0),
        CompletedTasks: Number(r.CompletedTasks || 0),
        InProgressTasks: Number(r.InProgressTasks || 0),
        PendingTasks: Number(r.PendingTasks || 0)
      }))
    };
  }
};
