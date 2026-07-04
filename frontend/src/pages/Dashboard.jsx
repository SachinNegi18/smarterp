import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Users, Truck, Package, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then((res) => setStats(res.data));
  }, []);

  if (!stats) {
    return <div className="text-slate-400">Loading dashboard...</div>;
  }

  const cards = [
    { label: 'Customers', value: stats.customerCount, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Suppliers', value: stats.supplierCount, icon: Truck, color: 'bg-purple-50 text-purple-600' },
    { label: 'Stock Items', value: stats.stockItemCount, icon: Package, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Low Stock Alerts', value: stats.lowStockCount, icon: AlertTriangle, color: 'bg-red-50 text-red-600' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1 text-sm">Overview of your business</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
              <Icon size={20} />
            </div>
            <p className="text-2xl font-bold text-slate-800 mt-3">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-emerald-600 mb-2">
            <TrendingUp size={18} />
            <span className="text-sm font-medium">Total Sales</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">₹{stats.totalSales.toFixed(2)}</p>
          <p className="text-xs text-slate-400 mt-1">{stats.salesCount} invoices</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-orange-600 mb-2">
            <TrendingDown size={18} />
            <span className="text-sm font-medium">Total Purchases</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">₹{stats.totalPurchases.toFixed(2)}</p>
          <p className="text-xs text-slate-400 mt-1">{stats.purchaseCount} bills</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-slate-600 mb-2">
            <Package size={18} />
            <span className="text-sm font-medium">Stock Value</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">₹{stats.totalStockValue.toFixed(2)}</p>
          <p className="text-xs text-slate-400 mt-1">at purchase price</p>
        </div>
      </div>
    </div>
  );
}