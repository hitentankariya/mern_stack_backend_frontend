import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProductList from './pages/products/ProductList';
import OrderList from './pages/orders/OrderList';
import CreateOrder from './pages/orders/CreateOrder';
import CreateProduct from './pages/products/CreateProduct';
import WarehouseManager from './pages/warehouses/WarehouseManager';
import Login from './pages/Login';
import EditProduct from './pages/products/EditProduct';
import CustomerList from './pages//customers/CustomerList';
import CreateCustomer from './pages/customers/CreateCustomer';
import OrderDetail from './pages/orders/OrderDetails';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  // If no token exists, redirect to login immediately
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Wrap protected routes here */}
        <Route path="/" element={
          <ProtectedRoute>
            <Navbar />
            <ProductList />
          </ProtectedRoute>
        } />

        <Route path="/orders" element={
          <ProtectedRoute>
            <Navbar />
            <OrderList />
          </ProtectedRoute>
        } />

        <Route path="/orders/create" element={
          <ProtectedRoute>
            <Navbar />
            <CreateOrder />
          </ProtectedRoute>
        } />

        <Route path="/orders/:id" element={
          <ProtectedRoute>
            <Navbar />
            <OrderDetail />
          </ProtectedRoute>
        } />

        <Route path="/customers" element={
          <ProtectedRoute>
            <Navbar />
            <CustomerList />
          </ProtectedRoute>
        } />

        <Route path="/customers/new" element={
          <ProtectedRoute>
            <CreateCustomer />
          </ProtectedRoute>
        } />

        <Route path="/edit/:id" element={<EditProduct />} />
        
        <Route path="/create" element={
          <ProtectedRoute>
            <Navbar />
            <CreateProduct />
          </ProtectedRoute>
        } />

        <Route path="/warehouses" element={
          <ProtectedRoute>
            <Navbar />
            <WarehouseManager />
          </ProtectedRoute>
        } />

        {/* Redirect any unknown paths to Home or Login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;