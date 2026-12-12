import React, { useEffect, useState } from 'react';
import { CheckSquare, Clock, AlertTriangle, CheckCircle2, Plus, X, Lock } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const Operations = () => {
  const { user } = useAuth();
  const isAdmin = ['super admin', 'admin'].includes(String(user?.role || '').toLowerCase().trim());

  const [tasks, setTasks] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    departmentId: '',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  });

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const [taskRes, deptRes] = await Promise.all([
        api.get('/operations/tasks'),
        api.get('/departments')
      ]);
      setTasks(taskRes.data.tasks || []);
      setDepartments(deptRes.data.departments || []);
    } catch (err) {
      toast.error('Failed to load operational tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      await api.patch(`/operations/tasks/${taskId}`, { status: newStatus });
      toast.success(`Task status changed to ${newStatus}`);
      fetchTasks();
    } catch (err) {
      toast.error('Failed to update task.');
    }
  };

  const openCreateModal = () => {
    setNewTask({
      title: '',
      description: '',
      departmentId: !isAdmin && user?.departmentId ? String(user.departmentId) : '',
      priority: 'Medium',
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const targetDeptId = !isAdmin ? String(user?.departmentId || '') : newTask.departmentId;

    if (!newTask.title || !targetDeptId) {
      toast.error('Please enter title and select department.');
      return;
    }

    try {
      await api.post('/operations/tasks', {
        ...newTask,
        departmentId: targetDeptId
      });
      toast.success('New operational task created!');
      setShowModal(false);
      setNewTask({
        title: '',
        description: '',
        departmentId: !isAdmin && user?.departmentId ? String(user.departmentId) : '',
        priority: 'Medium',
        dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
      });
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task.');
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-950/60 text-rose-400 border-rose-800/40';
      case 'High':
        return 'bg-amber-950/60 text-amber-400 border-amber-800/40';
      case 'Medium':
        return 'bg-blue-950/60 text-blue-400 border-blue-800/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Operations & Task Tracking</h2>
          <p className="text-xs text-slate-400">Live operational milestones and cross-department activities</p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Tasks Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="px-4 py-3">Task Title</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Assigned Owner</th>
                <th className="px-4 py-3 text-center">Priority</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-500">
                    Loading tasks from SQL Server...
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-500">
                    No active tasks found.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task.TaskID} className="hover:bg-slate-800/40 text-slate-300 transition-colors">
                    <td className="px-4 py-3 font-semibold text-white">
                      <div>{task.Title}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{task.Description}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                        {task.DepartmentName}
                      </span>
                    </td>
                    <td className="px-4 py-3">{task.AssignedToName || 'Unassigned'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${getPriorityBadge(task.Priority)}`}>
                        {task.Priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{String(task.DueDate).slice(0, 10)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        task.Status === 'Completed' 
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40' 
                          : task.Status === 'In Progress'
                          ? 'bg-blue-950/60 text-blue-400 border border-blue-800/40'
                          : 'bg-amber-950/60 text-amber-400 border border-amber-800/40'
                      }`}>
                        {task.Status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <select
                        value={task.Status}
                        onChange={(e) => handleUpdateStatus(task.TaskID, e.target.value)}
                        className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Task Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-4">Create Operational Task</h3>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="e.g. Server Migration Audit"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Department</label>
                {isAdmin ? (
                  <select
                    required
                    value={newTask.departmentId}
                    onChange={(e) => setNewTask({ ...newTask, departmentId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Select Department</option>
                    {departments.map(d => (
                      <option key={d.DepartmentID} value={d.DepartmentID}>{d.DepartmentName}</option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-1">
                    <div className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 flex items-center justify-between cursor-not-allowed">
                      <span className="font-semibold">{user?.departmentName || 'Assigned Department'}</span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-400">
                        <Lock className="w-3 h-3" /> Own Dept Only
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Only {user?.departmentName} department is allowed for your role. Only Admin can create tasks for all departments.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Description (Optional)</label>
                <textarea
                  rows={3}
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Task scope and deliverables..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all shadow-md shadow-indigo-600/30"
              >
                Create Task
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
