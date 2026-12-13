import React, { useEffect, useState } from 'react';
import { Building2, Users, IndianRupee, Shield, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setLoading(true);
        const res = await api.get('/departments');
        setDepartments(res.data.departments || []);
      } catch (err) {
        toast.error('Failed to load departments.');
      } finally {
        setLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  const formatINR = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Company Divisions & Departments</h2>
        <p className="text-xs text-slate-400">Departmental breakdown, leadership and staffing</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((dept) => (
          <div 
            key={dept.DepartmentID}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-slate-700 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Building2 className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                  Active
                </span>
              </div>

              <h3 className="text-base font-bold text-white mb-1">{dept.DepartmentName}</h3>
              <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                {dept.Description || 'Core operational enterprise department.'}
              </p>

              <div className="space-y-2 pt-3 border-t border-slate-800/80 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Head / Manager:</span>
                  <span className="font-semibold text-white">{dept.ManagerName || 'Not Assigned'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Active Staff:</span>
                  <span className="font-medium text-emerald-400">{dept.ActiveEmployeeCount || 0} Employees</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Monthly Payroll:</span>
                  <span className="font-mono text-slate-200">{formatINR(dept.TotalMonthlyPayroll)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate(`/employees?departmentId=${dept.DepartmentID}`)}
              className="mt-5 w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800/70 dark:hover:bg-indigo-950/50 border border-slate-200 hover:border-indigo-300 dark:border-slate-700/60 dark:hover:border-indigo-600/40 text-xs font-medium text-slate-700 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-200 flex items-center justify-center gap-1.5 transition-all"
            >
              <span>View Department Staff</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
