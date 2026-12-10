'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import type { CartItem, Watch } from './types';

interface CartContextType {
  items: CartItem[];
  addItem: (watch: Watch, quantity?: number) => void;
  removeItem: (watchId: number) => void;
  updateQuantity: (watchId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleCart: () => void;
}

const CART_STORAGE_KEY = 'chronos_cart_items';

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Load cart from localStorage upon client mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (err) {
      console.error('Failed to load cart from localStorage:', err);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist cart to localStorage whenever items change after initial hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error('Failed to persist cart to localStorage:', err);
    }
  }, [items, isHydrated]);

  const addItem = useCallback((watch: Watch, quantity = 1) => {
    if (quantity <= 0) return;
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.watch.id === watch.id);
      if (existingIndex > -1) {
        const updated = [...prevItems];
        const currentQty = updated[existingIndex].quantity;
        const maxAvailable = watch.stock;
        const newQty = Math.min(currentQty + quantity, maxAvailable);
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
        };
        return updated;
      }
      const allowedQty = Math.min(quantity, watch.stock);
      return [...prevItems, { watch, quantity: allowedQty }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((watchId: number) => {
    setItems((prevItems) => prevItems.filter((item) => item.watch.id !== watchId));
  }, []);

  const updateQuantity = useCallback((watchId: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(watchId);
      return;
    }
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.watch.id === watchId) {
          const maxAvailable = item.watch.stock;
          return {
            ...item,
            quantity: Math.min(quantity, maxAvailable),
          };
        }
        return item;
      })
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (err) {
      console.error('Failed to clear cart storage:', err);
    }
  }, []);

  const toggleCart = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const totalItems = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const totalPrice = useMemo(() => {
    return items.reduce((sum, item) => sum + item.watch.price * item.quantity, 0);
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
      isOpen,
      setIsOpen,
      toggleCart,
    }),
    [items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice, isOpen, toggleCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
