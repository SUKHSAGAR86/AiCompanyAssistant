import React, { useEffect, useState } from 'react';
import { ShoppingBag, Truck, Calendar, IndianRupee } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const Purchase = () => {
  const [purchases, setPurchases] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [range, setRange] = useState('this month');
  const [grandTotal, setGrandTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const [purchRes, venRes] = await Promise.all([
        api.get('/purchases', { params: { range } }),
        api.get('/purchases/vendors')
      ]);
      setPurchases(purchRes.data.purchases || []);
      setGrandTotal(purchRes.data.grandTotal || 0);
      setVendors(venRes.data.vendors || []);
    } catch (err) {
      toast.error('Failed to load purchase records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, [range]);

  const formatINR = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  const ranges = [
    { label: 'Today', value: 'today' },
    { label: 'Yesterday', value: 'yesterday' },
    { label: 'This Month', value: 'this month' },
    { label: 'Last Month', value: 'last month' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Procurement & Purchases</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Vendor purchase orders, hardware, and inventory sourcing</p>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl shadow-sm">
          {ranges.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                range === r.value 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-50 via-white to-slate-50 dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900 border border-amber-200/80 dark:border-amber-900/30 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200/60 dark:border-amber-500/20">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Procurement Expenditure ({range})</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">{formatINR(grandTotal)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Purchase Orders</p>
          <p className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">{purchases.length}</p>
        </div>
      </div>

      {/* Purchases Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="px-4 py-3">PO Number</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Vendor / Supplier</th>
                <th className="px-4 py-3">Procurement Officer</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-500">
                    Loading procurement data...
                  </td>
                </tr>
              ) : purchases.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-500">
                    No purchase orders found for {range}.
                  </td>
                </tr>
              ) : (
                purchases.map((p) => (
                  <tr key={p.PurchaseID} className="hover:bg-slate-800/40 text-slate-300 transition-colors">
                    <td className="px-4 py-3 font-mono font-medium text-amber-400">{p.InvoiceNumber}</td>
                    <td className="px-4 py-3 text-slate-400">{String(p.PurchaseDate).slice(0, 10)}</td>
                    <td className="px-4 py-3 font-semibold text-white">{p.VendorName}</td>
                    <td className="px-4 py-3">{p.BuyerName}</td>
                    <td className="px-4 py-3 text-right font-bold text-white">{formatINR(p.TotalAmount)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                        {p.PurchaseStatus}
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
