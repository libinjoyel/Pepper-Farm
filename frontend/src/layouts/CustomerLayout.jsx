import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import MobileBottomBar from '../components/common/MobileBottomBar.jsx';
import RateCalculatorModal from '../components/common/RateCalculatorModal.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function CustomerLayout() {
  const { isCalculatorOpen, closeCalculator, calculatorProduct } = useCart();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main className="customer-main-content" style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
      <MobileBottomBar />

      {/* Global Rate Calculator Modal */}
      <RateCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={closeCalculator}
        initialProduct={calculatorProduct}
      />
    </div>
  );
}

