import React, { createContext, useContext, useEffect, useState } from 'react';
import type { CartItem, Product } from '../types';

interface CartContextValue {
  items: CartItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, selectedSize: string, boxesCount: number, openDrawer?: boolean) => void;
  updateBoxes: (productId: string, selectedSize: string, boxesCount: number) => void;
  removeItem: (productId: string, selectedSize: string) => void;
  clearCart: () => void;
  totalBoxes: number;
  totalSqm: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = 'madkour_cart_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product, selectedSize: string, boxesCount: number, openDrawer = true) => {
    const safeBoxes = Math.max(1, Math.floor(boxesCount));
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.selectedSize === selectedSize
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], boxesCount: next[idx].boxesCount + safeBoxes };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          code: product.code,
          slug: product.slug,
          nameEn: product.nameEn,
          nameAr: product.nameAr,
          imageUrl: product.images[0] || '/images/cat-porcelain.jpg',
          selectedSize,
          colorEn: product.colorEn,
          colorAr: product.colorAr,
          finish: product.finish,
          boxCoverageSqm: product.boxCoverageSqm,
          piecesPerBox: product.piecesPerBox,
          effectivePricePerSqm: product.effectivePricePerSqm,
          stockSqm: product.stockSqm,
          boxesCount: safeBoxes,
        },
      ];
    });
    if (openDrawer) setDrawerOpen(true);
  };

  const updateBoxes = (productId: string, selectedSize: string, boxesCount: number) => {
    if (boxesCount <= 0) {
      removeItem(productId, selectedSize);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.selectedSize === selectedSize
          ? { ...i, boxesCount: Math.floor(boxesCount) }
          : i
      )
    );
  };

  const removeItem = (productId: string, selectedSize: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.selectedSize === selectedSize))
    );
  };

  const clearCart = () => setItems([]);

  const totalBoxes = items.reduce((sum, i) => sum + i.boxesCount, 0);
  const totalSqm = Math.round(items.reduce((sum, i) => sum + i.boxesCount * i.boxCoverageSqm, 0) * 100) / 100;
  const subtotal =
    Math.round(
      items.reduce(
        (sum, i) => sum + i.boxesCount * i.boxCoverageSqm * i.effectivePricePerSqm,
        0
      ) * 100
    ) / 100;

  return (
    <CartContext.Provider
      value={{
        items,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateBoxes,
        removeItem,
        clearCart,
        totalBoxes,
        totalSqm,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
