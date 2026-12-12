import { executeQuery } from '../config/db.js';

export const employeeController = {
  // GET /api/employees
  getAll: async (req, res, next) => {
    try {
      const { departmentId, search, status } = req.query;

      let query = `
        SELECT 
          e.EmployeeID,
          e.EmployeeCode,
          e.EmployeeName,
          e.Email,
          e.Phone,
          e.Designation,
          e.JoiningDate,
          e.Salary,
          e.EmployeeStatus,
          d.DepartmentID,
          d.DepartmentName
        FROM [dbo].[Employees] e
        INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
        WHERE 1=1
      `;
      const params = {};

      if (departmentId) {
        query += ` AND e.DepartmentID = @deptId`;
        params.deptId = Number(departmentId);
      }
      if (status) {
        query += ` AND e.EmployeeStatus = @status`;
        params.status = status;
      }
      if (search) {
        query += ` AND (e.EmployeeName LIKE '%' + @search + '%' OR e.EmployeeCode LIKE '%' + @search + '%' OR e.Designation LIKE '%' + @search + '%')`;
        params.search = search.trim();
      }

      query += ` ORDER BY e.EmployeeName ASC`;

      const rows = await executeQuery(query, params);

      // Hide confidential salary for standard employees viewing colleagues
      const sanitized = rows.map(emp => {
        if (req.user?.role === 'Employee' && req.user?.employeeId !== emp.EmployeeID) {
          const { Salary, ...rest } = emp;
          return rest;
        }
        return emp;
      });

      return res.json({
        success: true,
        count: sanitized.length,
        employees: sanitized
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/employees/:id
  getById: async (req, res, next) => {
    try {
      const id = req.params.id;
      const rows = await executeQuery(`
        SELECT 
          e.EmployeeID,
          e.EmployeeCode,
          e.EmployeeName,
          e.Email,
          e.Phone,
          e.Designation,
          e.JoiningDate,
          e.Salary,
          e.EmployeeStatus,
          d.DepartmentID,
          d.DepartmentName,
          m.EmployeeName AS ManagerName
        FROM [dbo].[Employees] e
        INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
        LEFT JOIN [dbo].[Employees] m ON d.ManagerEmployeeID = m.EmployeeID
        WHERE e.EmployeeID = @id
      `, { id: Number(id) });

      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Employee not found.' });
      }

      const emp = rows[0];
      if (req.user?.role === 'Employee' && req.user?.employeeId !== emp.EmployeeID) {
        delete emp.Salary;
      }

      return res.json({ success: true, employee: emp });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/employees/department/:departmentId
  getByDepartment: async (req, res, next) => {
    try {
      const deptId = req.params.departmentId;
      const rows = await executeQuery(`
        SELECT 
          e.EmployeeID,
          e.EmployeeCode,
          e.EmployeeName,
          e.Email,
          e.Designation,
          e.EmployeeStatus,
          d.DepartmentName
        FROM [dbo].[Employees] e
        INNER JOIN [dbo].[Departments] d ON e.DepartmentID = d.DepartmentID
        WHERE e.DepartmentID = @deptId AND e.EmployeeStatus = 'Active'
        ORDER BY e.EmployeeName ASC
      `, { deptId: Number(deptId) });

      return res.json({
        success: true,
        count: rows.length,
        employees: rows
      });
    } catch (err) {
      next(err);
    }
  }
};
