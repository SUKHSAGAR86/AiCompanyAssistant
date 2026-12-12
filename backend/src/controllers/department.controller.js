import { executeQuery, executeProcedure } from '../config/db.js';

export const departmentController = {
  // GET /api/departments
  getAll: async (req, res, next) => {
    try {
      const result = await executeProcedure('sp_GetDepartmentEmployeeCount');
      const counts = result.recordset || [];

      const rows = await executeQuery(`
        SELECT 
          d.DepartmentID,
          d.DepartmentName,
          d.Description,
          d.IsActive,
          m.EmployeeID AS ManagerID,
          m.EmployeeName AS ManagerName,
          m.Email AS ManagerEmail,
          m.Phone AS ManagerPhone
        FROM [dbo].[Departments] d
        LEFT JOIN [dbo].[Employees] m ON d.ManagerEmployeeID = m.EmployeeID
        WHERE d.IsActive = 1
        ORDER BY d.DepartmentName ASC
      `);

      const merged = rows.map(dept => {
        const c = counts.find(item => item.DepartmentID === dept.DepartmentID);
        return {
          ...dept,
          ActiveEmployeeCount: c ? c.ActiveEmployeeCount : 0,
          TotalMonthlyPayroll: c ? c.TotalMonthlyPayroll : 0
        };
      });

      return res.json({
        success: true,
        count: merged.length,
        departments: merged
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/departments/:id
  getById: async (req, res, next) => {
    try {
      const id = req.params.id;
      const rows = await executeQuery(`
        SELECT 
          d.DepartmentID,
          d.DepartmentName,
          d.Description,
          d.IsActive,
          m.EmployeeID AS ManagerID,
          m.EmployeeName AS ManagerName,
          m.Email AS ManagerEmail
        FROM [dbo].[Departments] d
        LEFT JOIN [dbo].[Employees] m ON d.ManagerEmployeeID = m.EmployeeID
        WHERE d.DepartmentID = @id
      `, { id: Number(id) });

      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Department not found.' });
      }

      return res.json({ success: true, department: rows[0] });
    } catch (err) {
      next(err);
    }
  }
};
