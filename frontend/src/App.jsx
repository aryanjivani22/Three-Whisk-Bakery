import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import StoreLayout from './layouts/StoreLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import StaffProtectedRoute from './components/StaffProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import { StaffAuthProvider } from './context/StaffAuthContext.jsx';

const ShopPage = lazy(() => import('./pages/ShopPage.jsx'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const CartPage = lazy(() => import('./pages/CartPage.jsx'));
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage.jsx'));
const AdminSectionPage = lazy(() => import('./pages/AdminSectionPage.jsx'));
const AdminStaffPage = lazy(() => import('./pages/AdminStaffPage.jsx'));
const AdminSettingsPage = lazy(() => import('./pages/AdminSettingsPage.jsx'));
const AdminCategoriesPage = lazy(() => import('./pages/AdminCategoriesPage.jsx'));
const AdminProductsPage = lazy(() => import('./pages/AdminProductsPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

export default function App() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-cocoa" role="status">Loading page...</div>}>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="account" element={<AccountPage />} />
          </Route>
        </Route>
        <Route path="admin" element={<StaffAuthProvider><Outlet /></StaffAuthProvider>}>
          <Route path="login" element={<AdminLoginPage />} />
          <Route element={<StaffProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route element={<StaffProtectedRoute roles={['admin', 'manager']} />}>
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="products" element={<AdminProductsPage />} />
              </Route>
              <Route element={<StaffProtectedRoute roles={['admin']} />}>
                <Route path="orders" element={<AdminSectionPage section="Orders" />} />
                <Route path="staff" element={<AdminStaffPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Route>
          </Route>
        </Route>
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}
