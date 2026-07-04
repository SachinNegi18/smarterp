const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const customersRoutes = require('./routes/customers');
const suppliersRoutes = require('./routes/suppliers');
const stockItemsRoutes = require('./routes/stockItems');
const purchasesRoutes = require('./routes/purchases');
const salesRoutes = require('./routes/sales');
const dashboardRoutes = require('./routes/dashboard');

app.use('/api/customers', customersRoutes);
app.use('/api/suppliers', suppliersRoutes);
app.use('/api/stock-items', stockItemsRoutes);
app.use('/api/purchases', purchasesRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/', (req, res) => {
  res.send('SmartERP backend is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});