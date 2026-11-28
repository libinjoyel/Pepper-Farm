import { Routes, Route } from 'react-router-dom';

// Layouts
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';

// Customer Pages
import HomePage from '../pages/customer/HomePage.jsx';
import ProductsPage from '../pages/customer/ProductsPage.jsx';
import ProductDetailPage from '../pages/customer/ProductDetailPage.jsx';
import CartPage from '../pages/customer/CartPage.jsx';
import CheckoutPage from '../pages/customer/CheckoutPage.jsx';
import OrderConfirmationPage from '../pages/customer/OrderConfirmationPage.jsx';
import LoginPage from '../pages/customer/LoginPage.jsx';
import RegisterPage from '../pages/customer/RegisterPage.jsx';
import OrderHistoryPage from '../pages/customer/OrderHistoryPage.jsx';
import AboutPage from '../pages/customer/AboutPage.jsx';
import ContactPage from '../pages/customer/ContactPage.jsx';
import RateCalculatorPage from '../pages/customer/RateCalculatorPage.jsx';

// Admin Pages
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import AdminProductsPage from '../pages/admin/AdminProductsPage.jsx';
import AdminProductFormPage from '../pages/admin/AdminProductFormPage.jsx';
import AdminOrdersPage from '../pages/admin/AdminOrdersPage.jsx';
import AdminOrderDetailPage from '../pages/admin/AdminOrderDetailPage.jsx';
import AdminInquiriesPage from '../pages/admin/AdminInquiriesPage.jsx';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage.jsx';

// Route Guards
import ProtectedRoute from './ProtectedRoute.jsx';
import AdminRoute from './AdminRoute.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      {/* 1. CUSTOMER PORTAL ROUTES */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-confirmation/:id" element={<OrderConfirmationPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/calculator" element={<RateCalculatorPage />} />
        <Route path="/rate-calculator" element={<RateCalculatorPage />} />
        <Route path="/risk-calculator" element={<RateCalculatorPage />} />

        {/* Customer Account & Order History (Protected) */}
        <Route
          path="/account/orders"
          element={
            <ProtectedRoute>
              <OrderHistoryPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 2. ADMIN PORTAL ROUTES (Strictly Role Protected) */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="products/new" element={<AdminProductFormPage />} />
        <Route path="products/edit/:id" element={<AdminProductFormPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="orders/:id" element={<AdminOrderDetailPage />} />
        <Route path="inquiries" element={<AdminInquiriesPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* 3. 404 CATCH-ALL */}
      <Route
        path="*"
        element={
          <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center' }}>
            <div className="card" style={{ padding: '3rem', maxWidth: '480px', margin: '0 auto' }}>
              <h1 style={{ color: 'var(--green-900)', fontSize: '2.5rem', marginBottom: '1rem' }}>404</h1>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                The pepper farm page you are looking for does not exist.
              </p>
              <a href="/" className="btn btn-primary">
                Return to Farm Home
              </a>
            </div>
          </div>
        }
      />
    </Routes>
  );
}

