import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from './store/useStore';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { DemoWalkthroughDrawer } from './components/DemoWalkthroughDrawer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { EquipmentDetailPage } from './pages/EquipmentDetailPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { SellEquipmentPage } from './pages/SellEquipmentPage';
import { LoginPage } from './pages/LoginPage';
import { SupplierPortalPage } from './pages/SupplierPortalPage';
import { CustomerAccountPage } from './pages/CustomerAccountPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/equipment/:id" element={<EquipmentDetailPage />} />
          <Route path="/cart" element={<CartCheckoutPage mode="cart" />} />
          <Route path="/checkout" element={<CartCheckoutPage mode="checkout" />} />
          <Route path="/sell" element={<SellEquipmentPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/supplier" element={<SupplierPortalPage />} />
          <Route path="/account" element={<CustomerAccountPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      <DemoWalkthroughDrawer />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <AppShell />
      </HashRouter>
    </StoreProvider>
  );
}
