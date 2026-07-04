import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import StockItems from './pages/StockItems';
import PurchaseVoucher from './pages/PurchaseVoucher';
import SalesVoucher from './pages/SalesVoucher';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/stock-items" element={<StockItems />} />
          <Route path="/purchase" element={<PurchaseVoucher />} />
          <Route path="/sales" element={<SalesVoucher />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;