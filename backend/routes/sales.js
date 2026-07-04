const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

// Get all sales vouchers with customer name
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('sales_vouchers')
    .select('*, customers(name), sales_items(*, stock_items(item_name))')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Create sales voucher with items, decrease stock, auto invoice number
router.post('/', async (req, res) => {
  const { customer_id, items } = req.body;
  // items = [{ stock_item_id, quantity, rate }]

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'At least one item is required' });
  }

  // Check stock availability first
  for (const i of items) {
    const { data: stockItem } = await supabase
      .from('stock_items')
      .select('quantity, item_name')
      .eq('id', i.stock_item_id)
      .single();
    if (!stockItem || Number(stockItem.quantity) < Number(i.quantity)) {
      return res.status(400).json({ error: `Insufficient stock for ${stockItem?.item_name || 'item'}` });
    }
  }

  const total_amount = items.reduce((sum, i) => sum + Number(i.quantity) * Number(i.rate), 0);

  // Auto-generate invoice number: INV-<count+1>
  const { count } = await supabase.from('sales_vouchers').select('*', { count: 'exact', head: true });
  const invoice_number = `INV-${String((count || 0) + 1).padStart(4, '0')}`;

  // 1. Create the voucher
  const { data: voucher, error: voucherError } = await supabase
    .from('sales_vouchers')
    .insert([{ customer_id, invoice_number, total_amount }])
    .select()
    .single();
  if (voucherError) return res.status(500).json({ error: voucherError.message });

  // 2. Insert items
  const itemRows = items.map((i) => ({
    sales_voucher_id: voucher.id,
    stock_item_id: i.stock_item_id,
    quantity: i.quantity,
    rate: i.rate,
    amount: Number(i.quantity) * Number(i.rate),
  }));
  const { error: itemsError } = await supabase.from('sales_items').insert(itemRows);
  if (itemsError) return res.status(500).json({ error: itemsError.message });

  // 3. Decrease stock for each item
  for (const i of items) {
    const { data: stockItem } = await supabase
      .from('stock_items')
      .select('quantity')
      .eq('id', i.stock_item_id)
      .single();
    const newQty = Number(stockItem.quantity) - Number(i.quantity);
    await supabase.from('stock_items').update({ quantity: newQty }).eq('id', i.stock_item_id);
  }

  res.json(voucher);
});

module.exports = router;