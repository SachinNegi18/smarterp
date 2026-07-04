const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

// Get all customers
router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Create customer
router.post('/', async (req, res) => {
  const { name, mobile, gst_number, address } = req.body;
  const { data, error } = await supabase.from('customers').insert([{ name, mobile, gst_number, address }]).select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

// Update customer
router.put('/:id', async (req, res) => {
  const { name, mobile, gst_number, address } = req.body;
  const { data, error } = await supabase.from('customers').update({ name, mobile, gst_number, address }).eq('id', req.params.id).select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

// Delete customer
router.delete('/:id', async (req, res) => {
  const { error } = await supabase.from('customers').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

module.exports = router;