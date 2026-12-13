import React, { useEffect, useState } from 'react';
import { Receipt, TrendingUp, ShoppingBag, AlertCircle, Clock, CheckCircle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const Accounts = () => {
  const [financial, setFinancial] = useState(null);
  const [pendingSales, setPendingSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAccountsData = async () => {
      try {
        setLoading(true);
        const [finRes, salesRes] = await Promise.all([
          api.get('/reports/financial', { params: { range: 'this month' } }),
          api.get('/sales', { params: { status: 'Pending' } })
        ]);
        setFinancial(finRes.data.summary);
        setPendingSales(salesRes.data.sales || []);
      } catch (err) {
        toast.error('Failed to load accounting data.');
      } finally {
        setLoading(false);
      }
    };
    fetchAccountsData();
  }, []);

  const formatINR = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Finance & Accounts Operations</h2>
        <p className="text-xs text-slate-400">P&L summary, receivables, payables, and invoicing compliance</p>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Monthly Revenue</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-400">{formatINR(financial?.totalRevenue)}</p>
          <p className="text-[11px] text-slate-400 mt-1">Completed Sales Invoices</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Monthly Procurement Expenses</span>
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-rose-400">{formatINR(financial?.totalExpenses)}</p>
          <p className="text-[11px] text-slate-400 mt-1">Vendor Invoices Settled</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Net Operating Margin</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-indigo-300">{formatINR(financial?.netProfit)}</p>
          <p className="text-[11px] text-emerald-400 mt-1">+ Positive Operating Margin</p>
        </div>
      </div>

      {/* Pending Receivables Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Pending Receivables (Unpaid Invoices)</h3>
            <p className="text-xs text-slate-400">Outstanding client payments requiring follow-up</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-950/60 text-amber-400 border border-amber-800/40">
            {pendingSales.length} Pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2.5">Invoice #</th>
                <th className="pb-2.5">Date</th>
                <th className="pb-2.5">Customer</th>
                <th className="pb-2.5">Sales Executive</th>
                <th className="pb-2.5 text-right">Outstanding Amount</th>
                <th className="pb-2.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {pendingSales.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-slate-500">
                    No pending receivables! All invoices are settled.
                  </td>
                </tr>
              ) : (
                pendingSales.map((s) => (
                  <tr key={s.SaleID} className="hover:bg-slate-800/40">
                    <td className="py-2.5 font-mono text-indigo-400 font-medium">{s.InvoiceNumber}</td>
                    <td className="py-2.5 text-slate-400">{String(s.SaleDate).slice(0, 10)}</td>
                    <td className="py-2.5 font-semibold text-white">{s.CustomerName}</td>
                    <td className="py-2.5">{s.EmployeeName}</td>
                    <td className="py-2.5 text-right font-bold text-amber-400">{formatINR(s.TotalAmount)}</td>
                    <td className="py-2.5 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-950/60 text-amber-400 border border-amber-800/40">
                        Pending Payment
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
