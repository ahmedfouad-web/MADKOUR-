import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface WishlistContextValue {
  wishlistIds: string[];
  isSaved: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const GUEST_WISHLIST_KEY = 'madkour_wishlist_v1';

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (user) {
      api
        .getWishlist()
        .then((res) => setWishlistIds(res.products.map((p) => p.id)))
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlistIds));
    }
  }, [wishlistIds, user]);

  const isSaved = (productId: string) => wishlistIds.includes(productId);

  const toggleWishlist = async (productId: string) => {
    if (user) {
      const res = await api.toggleWishlist(productId);
      setWishlistIds((prev) =>
        res.saved ? (prev.includes(productId) ? prev : [...prev, productId]) : prev.filter((id) => id !== productId)
      );
    } else {
      setWishlistIds((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistIds, isSaved, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
