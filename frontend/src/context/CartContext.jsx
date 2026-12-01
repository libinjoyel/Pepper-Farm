import { createContext, useContext, useState, useEffect } from 'react';
import { useSettings } from './SettingsContext.jsx';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { getNumericSetting } = useSettings();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync cart changes with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pf_cart', JSON.stringify(items));
    } catch (e) {
      console.error('Could not save cart:', e);
    }
  }, [items]);

  const computeSubtotal = (sellingMode, pricePerKg, packetWeightGrams, packetPrice, qtyGrams) => {
    if (sellingMode === 'PACKET' && packetWeightGrams > 0 && packetPrice > 0) {
      const pkts = qtyGrams / packetWeightGrams;
      return Math.round((packetPrice * pkts) * 100) / 100;
    }
    return Math.round(((pricePerKg * qtyGrams) / 1000) * 100) / 100;
  };

  const addToCart = (product, quantityGrams) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.productId === product.id);
      const availableStock = product.stock_grams;
      const sellingMode = product.selling_mode || 'CUSTOM_WEIGHT';
      const packetWeightGrams = product.packet_weight_grams || null;
      const packetPrice = product.packet_price || null;

      if (existingIndex > -1) {
        const currentQty = prev[existingIndex].quantityGrams;
        let newQty = Math.min(currentQty + quantityGrams, availableStock);
        if (sellingMode === 'PACKET' && packetWeightGrams > 0) {
          newQty = Math.floor(newQty / packetWeightGrams) * packetWeightGrams;
        }
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          sellingMode,
          packetWeightGrams,
          packetPrice,
          quantityGrams: newQty,
          subtotal: computeSubtotal(sellingMode, product.price_per_kg, packetWeightGrams, packetPrice, newQty)
        };
        return updated;
      } else {
        let safeQty = Math.min(quantityGrams, availableStock);
        if (sellingMode === 'PACKET' && packetWeightGrams > 0) {
          safeQty = Math.floor(safeQty / packetWeightGrams) * packetWeightGrams;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            variety: product.variety,
            pricePerKg: product.price_per_kg,
            sellingMode,
            packetWeightGrams,
            packetPrice,
            imageUrl: product.image_url,
            stockGrams: product.stock_grams,
            quantityGrams: safeQty,
            subtotal: computeSubtotal(sellingMode, product.price_per_kg, packetWeightGrams, packetPrice, safeQty)
          }
        ];
      }
    });
  };

  const updateQuantity = (productId, newQuantityGrams) => {
    if (newQuantityGrams <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          let safeQty = Math.min(newQuantityGrams, item.stockGrams);
          if (item.sellingMode === 'PACKET' && item.packetWeightGrams > 0) {
            safeQty = Math.max(item.packetWeightGrams, Math.floor(safeQty / item.packetWeightGrams) * item.packetWeightGrams);
          }
          return {
            ...item,
            quantityGrams: safeQty,
            subtotal: computeSubtotal(item.sellingMode, item.pricePerKg, item.packetWeightGrams, item.packetPrice, safeQty)
          };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  // Dynamic Calculations from Database Settings
  const freeDeliveryThreshold = getNumericSetting('free_delivery_threshold', 1000);
  const standardDeliveryFee = getNumericSetting('standard_delivery_fee', 60);

  const totalItemsCount = items.length;
  const totalGrams = items.reduce((sum, item) => sum + item.quantityGrams, 0);
  const itemsTotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const deliveryFee = itemsTotal >= freeDeliveryThreshold || itemsTotal === 0 ? 0 : standardDeliveryFee;
  const grandTotal = Math.round((itemsTotal + deliveryFee) * 100) / 100;

  // Standalone Grams-to-Kg Calculator Modal state
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [calculatorProduct, setCalculatorProduct] = useState(null);

  const openCalculator = (product = null) => {
    setCalculatorProduct(product);
    setCalculatorOpen(true);
  };

  const closeCalculator = () => {
    setCalculatorOpen(false);
    setCalculatorProduct(null);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItemsCount,
        totalGrams,
        itemsTotal,
        deliveryFee,
        grandTotal,
        freeDeliveryThreshold,
        standardDeliveryFee,
        isCalculatorOpen: calculatorOpen,
        calculatorProduct,
        openCalculator,
        closeCalculator
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

