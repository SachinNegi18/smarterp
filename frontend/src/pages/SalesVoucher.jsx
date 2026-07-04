import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Trash2 } from 'lucide-react';

export default function SalesVoucher() {
  const [customers, setCustomers] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [lineItems, setLineItems] = useState([{ stock_item_id: '', quantity: '', rate: '' }]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    const [c, i, v] = await Promise.all([
      api.get('/customers'),
      api.get('/stock-items'),
      api.get('/sales'),
    ]);
    setCustomers(c.data);
    setStockItems(i.data);
    setVouchers(v.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const addLine = () => setLineItems([...lineItems, { stock_item_id: '', quantity: '', rate: '' }]);

  const removeLine = (idx) => setLineItems(lineItems.filter((_, i) => i !== idx));

  const updateLine = (idx, field, value) => {
    const updated = [...lineItems];
    updated[idx][field] = value;
    if (field === 'stock_item_id') {
      const item = stockItems.find((s) => s.id === value);
      if (item) updated[idx].rate = item.selling_price;
    }
    setLineItems(updated);
  };

  const total = lineItems.reduce((sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.rate) || 0), 0);

  const getAvailableStock = (stockItemId) => {
    const item = stockItems.find((s) => s.id === stockItemId);
    return item ? item.quantity : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!customerId) return alert('Select a customer');
    const validItems = lineItems.filter((i) => i.stock_item_id && i.quantity && i.rate);
    if (validItems.length === 0) return alert('Add at least one valid item');

    try {
      await api.post('/sales', { customer_id: customerId, items: validItems });
      setCustomerId('');
      setLineItems([{ stock_item_id: '', quantity: '', rate: '' }]);
      fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Something went wrong');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Sales Voucher</h1>
        <p className="text-slate-500 mt-1 text-sm">Bill a customer — stock updates automatically, invoice auto-generated</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
        {errorMsg && (
          <div className="mb-4 px-4 py-2.5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-1">Customer *</label>
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full max-w-sm border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="block text-sm font-medium text-slate-700 mb-2">Items</label>
            <div className="space-y-2">
              {lineItems.map((line, idx) => {
                const available = getAvailableStock(line.stock_item_id);
                return (
                  <div key={idx} className="flex gap-2 items-center">
                    <select
                      value={line.stock_item_id}
                      onChange={(e) => updateLine(idx, 'stock_item_id', e.target.value)}
                      className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select item</option>
                      {stockItems.map((s) => (
                        <option key={s.id} value={s.id}>{s.item_name} (Stock: {s.quantity})</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Qty"
                      value={line.quantity}
                      onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                      className="w-24 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      placeholder="Rate"
                      value={line.rate}
                      onChange={(e) => updateLine(idx, 'rate', e.target.value)}
                      className="w-28 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="w-24 text-sm text-slate-600 text-right">
                      ₹{((Number(line.quantity) || 0) * (Number(line.rate) || 0)).toFixed(2)}
                    </span>
                    <button type="button" onClick={() => removeLine(idx)} className="p-2 text-slate-400 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={addLine}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium mt-2"
            >
              <Plus size={16} /> Add Line
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-4 mt-4">
            <span className="text-lg font-semibold text-slate-800">Total: ₹{total.toFixed(2)}</span>
            <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">
              Save Sales Voucher
            </button>
          </div>
        </form>
      </div>

      <h2 className="text-lg font-semibold text-slate-800 mb-3">Recent Invoices</h2>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Invoice No.</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Customer</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Items</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Total</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : vouchers.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">No sales yet.</td></tr>
            ) : (
              vouchers.map((v) => (
                <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-blue-600">{v.invoice_number}</td>
                  <td className="px-5 py-3 text-slate-600">{v.customers?.name || '-'}</td>
                  <td className="px-5 py-3 text-slate-600">
                    {v.sales_items?.map((si) => si.stock_items?.item_name).join(', ')}
                  </td>
                  <td className="px-5 py-3 text-slate-600">₹{v.total_amount}</td>
                  <td className="px-5 py-3 text-slate-500 text-xs">{new Date(v.created_at).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}