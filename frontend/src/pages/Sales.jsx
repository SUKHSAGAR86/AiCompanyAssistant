import React, { useEffect, useState } from 'react';
import { TrendingUp, Calendar, FileText, X, CheckCircle, Clock } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const Sales = () => {
  const [sales, setSales] = useState([]);
  const [range, setRange] = useState('this month');
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoiceDetails, setInvoiceDetails] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const res = await api.get('/sales', { params: { range } });
      setSales(res.data.sales || []);
      setTotalAmount(res.data.totalAmount || 0);
    } catch (err) {
      toast.error('Failed to load sales invoices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [range]);

  const openInvoiceModal = async (invoiceNumber) => {
    try {
      setSelectedInvoice(invoiceNumber);
      setModalLoading(true);
      const res = await api.get(`/sales/invoice/${invoiceNumber}`);
      setInvoiceDetails(res.data);
    } catch (err) {
      toast.error('Failed to load invoice line items.');
      setSelectedInvoice(null);
    } finally {
      setModalLoading(false);
    }
  };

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
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Sales & Revenue Operations</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Live invoices and revenue records from SQL Server</p>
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
      <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50 via-white to-slate-50 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900 border border-indigo-200/80 dark:border-indigo-900/40 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Selected Period Revenue ({range})</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">{formatINR(totalAmount)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Invoices</p>
          <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">{sales.length}</p>
        </div>
      </div>

      {/* Sales Invoices Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="px-4 py-3">Invoice #</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Sales Executive</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-500">
                    Loading sales records...
                  </td>
                </tr>
              ) : sales.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-500">
                    No sales invoices found for {range}.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale.SaleID} className="hover:bg-slate-800/40 text-slate-300 transition-colors">
                    <td className="px-4 py-3 font-mono font-medium text-indigo-400">{sale.InvoiceNumber}</td>
                    <td className="px-4 py-3 text-slate-400">{String(sale.SaleDate).slice(0, 10)}</td>
                    <td className="px-4 py-3 font-semibold text-white">{sale.CustomerName}</td>
                    <td className="px-4 py-3">{sale.EmployeeName}</td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-400">{formatINR(sale.TotalAmount)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                        {sale.PaymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => openInvoiceModal(sale.InvoiceNumber)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-indigo-600 hover:text-white text-[11px] font-medium transition-colors"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedInvoice(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {modalLoading || !invoiceDetails ? (
              <div className="py-12 text-center text-slate-400">Loading invoice items...</div>
            ) : (
              <div className="space-y-4">
                <div className="border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-base font-bold text-white">Invoice {invoiceDetails.invoice?.InvoiceNumber}</h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Customer: <strong className="text-slate-200">{invoiceDetails.invoice?.CustomerName}</strong> | Executive: {invoiceDetails.invoice?.EmployeeName}
                  </p>
                </div>

                {/* Items Table */}
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-950 text-slate-400">
                      <tr>
                        <th className="px-3.5 py-2.5">Code</th>
                        <th className="px-3.5 py-2.5">Product</th>
                        <th className="px-3.5 py-2.5 text-center">Qty</th>
                        <th className="px-3.5 py-2.5 text-right">Unit Price</th>
                        <th className="px-3.5 py-2.5 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-300">
                      {(invoiceDetails.items || []).map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-3.5 py-2 font-mono text-indigo-400">{item.ProductCode}</td>
                          <td className="px-3.5 py-2 font-medium text-white">{item.ProductName}</td>
                          <td className="px-3.5 py-2 text-center">{item.Quantity}</td>
                          <td className="px-3.5 py-2 text-right">{formatINR(item.UnitPrice)}</td>
                          <td className="px-3.5 py-2 text-right font-semibold">{formatINR(item.LineTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-400">Grand Total Amount:</span>
                  <span className="text-lg font-bold text-emerald-400">
                    {formatINR(invoiceDetails.invoice?.TotalAmount)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
