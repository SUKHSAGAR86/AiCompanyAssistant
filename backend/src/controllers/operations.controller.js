import { executeQuery } from '../config/db.js';

const isAdminRole = (role) => ['super admin', 'admin'].includes(String(role || '').toLowerCase().trim());

export const operationsController = {
  // GET /api/operations/tasks
  getTasks: async (req, res, next) => {
    try {
      const { departmentId, status, priority } = req.query;

      let query = `
        SELECT 
          t.TaskID,
          t.Title,
          t.Description,
          t.DueDate,
          t.Priority,
          t.Status,
          t.CreatedAt,
          d.DepartmentID,
          d.DepartmentName,
          e.EmployeeID AS AssignedToID,
          e.EmployeeName AS AssignedToName
        FROM [dbo].[Tasks] t
        INNER JOIN [dbo].[Departments] d ON t.DepartmentID = d.DepartmentID
        LEFT JOIN [dbo].[Employees] e ON t.AssignedToEmployeeID = e.EmployeeID
        WHERE 1=1
      `;
      const params = {};

      if (departmentId) {
        query += ` AND t.DepartmentID = @deptId`;
        params.deptId = Number(departmentId);
      }
      if (status) {
        query += ` AND t.Status = @status`;
        params.status = status;
      }
      if (priority) {
        query += ` AND t.Priority = @priority`;
        params.priority = priority;
      }

      query += ` ORDER BY CASE t.Priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 WHEN 'Medium' THEN 3 ELSE 4 END, t.DueDate ASC`;

      const rows = await executeQuery(query, params);

      return res.json({
        success: true,
        count: rows.length,
        tasks: rows
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/operations/tasks
  createTask: async (req, res, next) => {
    try {
      const { title, description, departmentId, assignedToEmployeeId, dueDate, priority } = req.body;
      const user = req.user || {};
      const isAdmin = isAdminRole(user.role);

      if (!isAdmin) {
        if (!user.departmentId) {
          return res.status(403).json({
            success: false,
            message: 'Access denied: No department is assigned to your user profile.'
          });
        }
        if (departmentId && Number(departmentId) !== Number(user.departmentId)) {
          return res.status(403).json({
            success: false,
            message: `Forbidden: You can only create operational tasks for your own department (${user.departmentName}). Other departments are not allowed.`
          });
        }
      }

      const targetDeptId = isAdmin ? Number(departmentId) : Number(user.departmentId);

      if (!title || !targetDeptId || !dueDate) {
        return res.status(400).json({
          success: false,
          message: 'Title, department ID, and due date are required.'
        });
      }

      const rows = await executeQuery(`
        INSERT INTO [dbo].[Tasks] ([Title], [Description], [DepartmentID], [AssignedToEmployeeID], [DueDate], [Priority], [Status])
        OUTPUT INSERTED.TaskID
        VALUES (@title, @description, @deptId, @assignedId, @dueDate, @priority, 'Pending')
      `, {
        title: title.trim(),
        description: description || null,
        deptId: targetDeptId,
        assignedId: assignedToEmployeeId ? Number(assignedToEmployeeId) : null,
        dueDate,
        priority: priority || 'Medium'
      });

      return res.status(201).json({
        success: true,
        message: 'Task created successfully.',
        taskId: rows[0]?.TaskID
      });
    } catch (err) {
      next(err);
    }
  },

  // PATCH /api/operations/tasks/:id
  updateTaskStatus: async (req, res, next) => {
    try {
      const id = req.params.id;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ success: false, message: 'Status is required.' });
      }

      await executeQuery(`
        UPDATE [dbo].[Tasks]
        SET [Status] = @status, [UpdatedAt] = SYSUTCDATETIME()
        WHERE [TaskID] = @id
      `, { id: Number(id), status });

      return res.json({
        success: true,
        message: 'Task status updated.'
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/operations/department-report
  getDepartmentReport: async (req, res, next) => {
    try {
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

      return res.json({
        success: true,
        report: rows
      });
    } catch (err) {
      next(err);
    }
  }
};
