import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Trash2 } from 'lucide-react';

export default function PurchaseVoucher() {
  const [suppliers, setSuppliers] = useState([]);
  const [stockItems, setStockItems] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [billNumber, setBillNumber] = useState('');
  const [lineItems, setLineItems] = useState([{ stock_item_id: '', quantity: '', rate: '' }]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    const [s, i, v] = await Promise.all([
      api.get('/suppliers'),
      api.get('/stock-items'),
      api.get('/purchases'),
    ]);
    setSuppliers(s.data);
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
    // auto-fill rate from item's purchase price when item selected
    if (field === 'stock_item_id') {
      const item = stockItems.find((s) => s.id === value);
      if (item) updated[idx].rate = item.purchase_price;
    }
    setLineItems(updated);
  };

  const total = lineItems.reduce((sum, i) => sum + (Number(i.quantity) || 0) * (Number(i.rate) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supplierId) return alert('Select a supplier');
    const validItems = lineItems.filter((i) => i.stock_item_id && i.quantity && i.rate);
    if (validItems.length === 0) return alert('Add at least one valid item');

    await api.post('/purchases', {
      supplier_id: supplierId,
      bill_number: billNumber,
      items: validItems,
    });

    setSupplierId('');
    setBillNumber('');
    setLineItems([{ stock_item_id: '', quantity: '', rate: '' }]);
    fetchAll();
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Purchase Voucher</h1>
        <p className="text-slate-500 mt-1 text-sm">Record supplier purchases — stock updates automatically</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Supplier *</label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Bill Number</label>
              <input
                value={billNumber}
                onChange={(e) => setBillNumber(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. BILL-001"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="block text-sm font-medium text-slate-700 mb-2">Items</label>
            <div className="space-y-2">
              {lineItems.map((line, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <select
                    value={line.stock_item_id}
                    onChange={(e) => updateLine(idx, 'stock_item_id', e.target.value)}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select item</option>
                    {stockItems.map((s) => (
                      <option key={s.id} value={s.id}>{s.item_name}</option>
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
              ))}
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
              Save Purchase Voucher
            </button>
          </div>
        </form>
      </div>

      <h2 className="text-lg font-semibold text-slate-800 mb-3">Recent Purchases</h2>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Bill No.</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Supplier</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Items</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Total</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-600">Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">Loading...</td></tr>
            ) : vouchers.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-slate-400">No purchases yet.</td></tr>
            ) : (
              vouchers.map((v) => (
                <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-slate-800">{v.bill_number || '-'}</td>
                  <td className="px-5 py-3 text-slate-600">{v.suppliers?.name || '-'}</td>
                  <td className="px-5 py-3 text-slate-600">
                    {v.purchase_items?.map((pi) => pi.stock_items?.item_name).join(', ')}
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