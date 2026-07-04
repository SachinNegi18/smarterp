const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

// Get all purchase vouchers with supplier name
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('purchase_vouchers')
    .select('*, suppliers(name), purchase_items(*, stock_items(item_name))')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Create purchase voucher with items, and increase stock
router.post('/', async (req, res) => {
  const { supplier_id, bill_number, items } = req.body;
  // items = [{ stock_item_id, quantity, rate }]

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'At least one item is required' });
  }

  const total_amount = items.reduce((sum, i) => sum + Number(i.quantity) * Number(i.rate), 0);

  // 1. Create the voucher
  const { data: voucher, error: voucherError } = await supabase
    .from('purchase_vouchers')
    .insert([{ supplier_id, bill_number, total_amount }])
    .select()
    .single();
  if (voucherError) return res.status(500).json({ error: voucherError.message });

  // 2. Insert items
  const itemRows = items.map((i) => ({
    purchase_voucher_id: voucher.id,
    stock_item_id: i.stock_item_id,
    quantity: i.quantity,
    rate: i.rate,
    amount: Number(i.quantity) * Number(i.rate),
  }));
  const { error: itemsError } = await supabase.from('purchase_items').insert(itemRows);
  if (itemsError) return res.status(500).json({ error: itemsError.message });

  // 3. Increase stock for each item
  for (const i of items) {
    const { data: stockItem } = await supabase
      .from('stock_items')
      .select('quantity')
      .eq('id', i.stock_item_id)
      .single();
    const newQty = Number(stockItem.quantity) + Number(i.quantity);
    await supabase.from('stock_items').update({ quantity: newQty }).eq('id', i.stock_item_id);
  }

  res.json(voucher);
});

module.exports = router;