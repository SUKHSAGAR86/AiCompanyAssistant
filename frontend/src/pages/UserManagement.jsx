import React, { useEffect, useState } from 'react';
import { ShieldCheck, User, Shield, Key, CheckCircle, Lock } from 'lucide-react';
import api from '../services/api';

export const UserManagement = () => {
  const [users, setUsers] = useState([
    { UserID: 1, Username: 'admin', EmployeeName: 'System Admin', UserRole: 'Super Admin', DepartmentName: 'All Departments', IsActive: 1 },
    { UserID: 2, Username: 'ramesh.sales', EmployeeName: 'Ramesh Sharma', UserRole: 'Employee', DepartmentName: 'Sales', IsActive: 1 },
    { UserID: 3, Username: 'vikram.manager', EmployeeName: 'Vikram Singh', UserRole: 'Department Manager', DepartmentName: 'Sales', IsActive: 1 },
    { UserID: 4, Username: 'anita.hr', EmployeeName: 'Anita Roy', UserRole: 'Department Manager', DepartmentName: 'HR', IsActive: 1 },
    { UserID: 5, Username: 'deepa.accounts', EmployeeName: 'Deepa Gupta', UserRole: 'Department Manager', DepartmentName: 'Accounts', IsActive: 1 },
    { UserID: 6, Username: 'priya.it', EmployeeName: 'Priya Patel', UserRole: 'Department Manager', DepartmentName: 'IT', IsActive: 1 }
  ]);

  const roles = [
    { name: 'Super Admin', desc: 'Unrestricted enterprise access to all SQL Server records, AI tools, and configurations' },
    { name: 'Department Manager', desc: 'Departmental oversight, department invoices, team assignments, and operational reports' },
    { name: 'Employee', desc: 'Personal sales records, public directories, assigned operational tasks, and assistant Q&A' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">User Accounts & Access Control (RBAC)</h2>
        <p className="text-xs text-slate-400">Security enforcement for database records, tools, and API endpoints</p>
      </div>

      {/* Role Definitions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roles.map((r) => (
          <div key={r.name} className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-400 mb-1.5">
              <Shield className="w-4 h-4" />
              <h4 className="text-xs font-bold text-white">{r.name}</h4>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Configured User Accounts</h3>
          <span className="text-xs text-slate-400 font-mono">Bcrypt Hashed • JWT Secured</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Employee Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Security Role</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {users.map((u) => (
                <tr key={u.UserID} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-indigo-400 font-medium">{u.Username}</td>
                  <td className="px-4 py-3 font-semibold text-white">{u.EmployeeName}</td>
                  <td className="px-4 py-3">{u.DepartmentName}</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-indigo-950/60 text-indigo-300 border border-indigo-800/40">
                      {u.UserRole}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
