import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Truck, Package, ShoppingCart, FileText } from 'lucide-react';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/stock-items', label: 'Stock Items', icon: Package },
  { to: '/sales', label: 'Sales Voucher', icon: ShoppingCart },
  { to: '/purchase', label: 'Purchase Voucher', icon: FileText },
];

export default function Sidebar() {
  return (
    <aside className="w-64 h-screen bg-slate-900 text-slate-200 flex flex-col fixed left-0 top-0">
      <div className="px-6 py-5 border-b border-slate-800">
        <h1 className="text-xl font-bold text-white tracking-tight">SmartERP</h1>
        <p className="text-xs text-slate-400 mt-0.5">Billing & Inventory</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="px-6 py-4 border-t border-slate-800 text-xs text-slate-500">
        v1.0.0 MVP
      </div>
    </aside>
  );
}