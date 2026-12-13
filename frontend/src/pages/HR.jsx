import React, { useEffect, useState } from 'react';
import { UserCheck, Users, Calendar, Award, UserPlus } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const HR = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHRData = async () => {
      try {
        setLoading(true);
        const [empRes, deptRes] = await Promise.all([
          api.get('/employees'),
          api.get('/departments')
        ]);
        setEmployees(empRes.data.employees || []);
        setDepartments(deptRes.data.departments || []);
      } catch (err) {
        toast.error('Failed to load HR data.');
      } finally {
        setLoading(false);
      }
    };
    fetchHRData();
  }, []);

  const totalHeadcount = employees.length;
  const activeCount = employees.filter(e => e.EmployeeStatus === 'Active').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Human Resources & Talent Operations</h2>
        <p className="text-xs text-slate-400">Headcount distribution, recruitment, and organizational structure</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Total Headcount</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">{totalHeadcount}</p>
          <p className="text-[11px] text-slate-400 mt-1">Across 7 Divisions</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Active Personnel</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-400">{activeCount}</p>
          <p className="text-[11px] text-emerald-400 mt-1">100% Operational Capacity</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Departments</span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-purple-400">{departments.length}</p>
          <p className="text-[11px] text-slate-400 mt-1">Managed Structure</p>
        </div>
      </div>

      {/* Department Staffing Overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-white mb-3">Departmental Staffing Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2.5">Department</th>
                <th className="pb-2.5">Head of Department</th>
                <th className="pb-2.5 text-center">Active Staff</th>
                <th className="pb-2.5 text-right">Monthly Payroll</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {departments.map((d) => (
                <tr key={d.DepartmentID} className="hover:bg-slate-800/40">
                  <td className="py-2.5 font-semibold text-white">{d.DepartmentName}</td>
                  <td className="py-2.5">{d.ManagerName || 'Unassigned'}</td>
                  <td className="py-2.5 text-center font-medium text-emerald-400">{d.ActiveEmployeeCount}</td>
                  <td className="py-2.5 text-right font-mono">
                    ₹{Number(d.TotalMonthlyPayroll || 0).toLocaleString('en-IN')}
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
