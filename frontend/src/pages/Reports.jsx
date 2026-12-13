import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Calendar, ArrowUpRight, ArrowDownRight, Printer } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const Reports = () => {
  const [monthlyComparison, setMonthlyComparison] = useState(null);
  const [deptSales, setDeptSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const [compRes, deptRes] = await Promise.all([
          api.get('/reports/monthly-sales'),
          api.get('/reports/department-sales')
        ]);
        setMonthlyComparison(compRes.data);
        setDeptSales(deptRes.data.departments || []);
      } catch (err) {
        toast.error('Failed to load analytical reports.');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const formatINR = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Executive Intelligence & Reports</h2>
          <p className="text-xs text-slate-400">Audited comparative revenue, growth trends, and department analytics</p>
        </div>

        <button
          onClick={handlePrint}
          className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-white text-xs font-semibold flex items-center gap-1.5 transition-all border border-slate-200 dark:border-slate-700 shadow-sm"
        >
          <Printer className="w-4 h-4 text-slate-400" />
          <span>Print / Export Report</span>
        </button>
      </div>

      {/* Monthly Comparative Card */}
      {monthlyComparison && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white">{monthlyComparison.reportName}</h3>
              <p className="text-xs text-slate-400">Comparing current billing month against previous period</p>
            </div>
            <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
              monthlyComparison.variance.trend === 'growth'
                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                : 'bg-rose-950/60 text-rose-400 border border-rose-800/40'
            }`}>
              {monthlyComparison.variance.trend === 'growth' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              {monthlyComparison.variance.percentage}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <p className="text-xs text-slate-400">Current Month ({monthlyComparison.currentMonth?.period})</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{formatINR(monthlyComparison.currentMonth?.total)}</p>
              <p className="text-[11px] text-slate-400 mt-1">{monthlyComparison.currentMonth?.invoices} completed invoices</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <p className="text-xs text-slate-400">Previous Month ({monthlyComparison.lastMonth?.period})</p>
              <p className="text-2xl font-bold text-slate-300 mt-1">{formatINR(monthlyComparison.lastMonth?.total)}</p>
              <p className="text-[11px] text-slate-400 mt-1">{monthlyComparison.lastMonth?.invoices} completed invoices</p>
            </div>
          </div>
        </div>
      )}

      {/* Department-wise Contribution Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-white mb-1">Department Revenue Contribution</h3>
        <p className="text-xs text-slate-400 mb-4">Volume and percentage of total corporate sales</p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2.5">Department</th>
                <th className="pb-2.5 text-center">Invoices</th>
                <th className="pb-2.5 text-right">Revenue</th>
                <th className="pb-2.5 text-right">Corporate Contribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {deptSales.map((d, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40">
                  <td className="py-2.5 font-semibold text-white">{d.DepartmentName}</td>
                  <td className="py-2.5 text-center">{d.TotalInvoices}</td>
                  <td className="py-2.5 text-right font-bold text-emerald-400">{formatINR(d.Revenue)}</td>
                  <td className="py-2.5 text-right font-medium text-indigo-400">{d.Contribution}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
