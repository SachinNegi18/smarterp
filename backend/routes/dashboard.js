const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

router.get('/', async (req, res) => {
  const [customers, suppliers, stockItems, sales, purchases] = await Promise.all([
    supabase.from('customers').select('*', { count: 'exact', head: true }),
    supabase.from('suppliers').select('*', { count: 'exact', head: true }),
    supabase.from('stock_items').select('*'),
    supabase.from('sales_vouchers').select('total_amount'),
    supabase.from('purchase_vouchers').select('total_amount'),
  ]);

  const totalStockValue = (stockItems.data || []).reduce((sum, i) => sum + Number(i.quantity) * Number(i.purchase_price), 0);
  const lowStockCount = (stockItems.data || []).filter((i) => Number(i.quantity) <= 5).length;
  const totalSales = (sales.data || []).reduce((sum, s) => sum + Number(s.total_amount), 0);
  const totalPurchases = (purchases.data || []).reduce((sum, p) => sum + Number(p.total_amount), 0);

  res.json({
    customerCount: customers.count || 0,
    supplierCount: suppliers.count || 0,
    stockItemCount: (stockItems.data || []).length,
    lowStockCount,
    totalStockValue,
    totalSales,
    totalPurchases,
    salesCount: (sales.data || []).length,
    purchaseCount: (purchases.data || []).length,
  });
});

module.exports = router;