const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('stock_items').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post('/', async (req, res) => {
  const { item_name, sku, purchase_price, selling_price, quantity, gst_percent } = req.body;
  const { data, error } = await supabase.from('stock_items').insert([{ item_name, sku, purchase_price, selling_price, quantity, gst_percent }]).select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

router.put('/:id', async (req, res) => {
  const { item_name, sku, purchase_price, selling_price, quantity, gst_percent } = req.body;
  const { data, error } = await supabase.from('stock_items').update({ item_name, sku, purchase_price, selling_price, quantity, gst_percent }).eq('id', req.params.id).select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

router.delete('/:id', async (req, res) => {
  const { error } = await supabase.from('stock_items').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

module.exports = router;