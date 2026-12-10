'use client';

import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ShieldCheck, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { useCart } from '../lib/cart';
import { api } from '../lib/api';
import type { CreateOrderPayload } from '../lib/types';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, clearCart, totalPrice } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccessId, setOrderSuccessId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const formattedTotal = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(totalPrice);

  const handleClose = () => {
    setIsOpen(false);
    setShowCheckout(false);
    setErrorMessage(null);
    setOrderSuccessId(null);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!customerName.trim() || !customerEmail.trim() || !address.trim()) {
      setErrorMessage('Please fill in all checkout fields.');
      return;
    }

    if (items.length === 0) {
      setErrorMessage('Your bag is currently empty.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateOrderPayload = {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        address: address.trim(),
        items: items.map((item) => ({
          watchId: item.watch.id,
          quantity: item.quantity,
        })),
      };

      const order = await api.createOrder(payload);
      setOrderSuccessId(order.id);
      clearCart();
      setShowCheckout(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to complete acquisition. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop blur overlay */}
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-obsidian/80 backdrop-blur-md transition-opacity duration-300 animate-fadeIn"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-surface border-l border-gold-400/20 shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col justify-between text-neutral-100 z-50">
          {/* Drawer Header */}
          <div className="p-6 border-b border-gold-400/15 flex items-center justify-between bg-surfaceLight/50">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-gold-400" />
              <h2 className="font-serif text-lg font-bold tracking-wider uppercase text-white">
                Acquisition Bag
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close Drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {orderSuccessId ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-gold-400/20 border border-gold-400/50 flex items-center justify-center mx-auto text-gold-400 shadow-gold">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-white">Order Confirmed</h3>
                <p className="text-xs text-neutral-300 max-w-xs mx-auto leading-relaxed">
                  Your bespoke timepiece acquisition has been reserved.
                  Reference number: <span className="text-gold-300 font-mono font-bold">#{orderSuccessId}</span>
                </p>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 text-obsidian text-xs uppercase tracking-widest font-semibold hover:shadow-gold transition-all"
                  >
                    Return to Collection
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="text-center py-20 space-y-4">
                <ShoppingBag className="w-12 h-12 text-neutral-600 mx-auto" />
                <p className="text-sm text-neutral-400 uppercase tracking-widest">
                  Your bag is currently empty
                </p>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                  Explore our curated catalogue of Swiss luxury timepieces to begin your collection.
                </p>
              </div>
            ) : !showCheckout ? (
              /* Item List */
              <div className="space-y-4">
                {items.map(({ watch, quantity }) => {
                  const itemPrice = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    maximumFractionDigits: 0,
                  }).format(watch.price * quantity);

                  return (
                    <div
                      key={watch.id}
                      className="flex items-center space-x-4 p-3 rounded-xl bg-surfaceLight/60 border border-gold-400/10 hover:border-gold-400/25 transition-all"
                    >
                      <img
                        src={watch.image_url || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=400&q=80'}
                        alt={watch.name}
                        className="w-16 h-16 object-contain rounded-md bg-obsidian/60 p-1 border border-white/5"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-widest text-gold-400 font-semibold truncate">
                          {watch.brand}
                        </p>
                        <h4 className="font-serif text-sm font-semibold text-white truncate">
                          {watch.name}
                        </h4>
                        <p className="text-xs text-gold-300 font-mono mt-0.5">{itemPrice}</p>

                        {/* Quantity controls */}
                        <div className="flex items-center space-x-2 mt-2">
                          <button
                            type="button"
                            onClick={() => updateQuantity(watch.id, quantity - 1)}
                            className="p-1 rounded bg-obsidian text-neutral-300 hover:text-gold-300 border border-neutral-700 hover:border-gold-400/40"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-mono font-medium px-2">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(watch.id, quantity + 1)}
                            disabled={quantity >= watch.stock}
                            className="p-1 rounded bg-obsidian text-neutral-300 hover:text-gold-300 border border-neutral-700 hover:border-gold-400/40 disabled:opacity-40 disabled:hover:text-neutral-300"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(watch.id)}
                        className="p-2 text-neutral-500 hover:text-rose-400 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Streamlined Checkout Form */
              <form onSubmit={handleSubmitOrder} className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <span className="text-xs uppercase tracking-widest text-gold-300 font-semibold">
                    Client & Delivery Details
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCheckout(false)}
                    className="text-xs text-neutral-400 hover:text-white underline"
                  >
                    Back to Bag
                  </button>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/50 flex items-start space-x-2 text-rose-200 text-xs">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Lord / Lady / Full Name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-obsidian border border-neutral-700 focus:border-gold-400 focus:outline-none text-xs text-white placeholder-neutral-600 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="client@chronos-couture.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-obsidian border border-neutral-700 focus:border-gold-400 focus:outline-none text-xs text-white placeholder-neutral-600 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
                    Shipping Address
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Private Residence, Suite, City, Country"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-obsidian border border-neutral-700 focus:border-gold-400 focus:outline-none text-xs text-white placeholder-neutral-600 transition-colors resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center space-x-2 text-[11px] text-neutral-400">
                  <ShieldCheck className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Secured with Lloyd's of London full transit insurance</span>
                </div>
              </form>
            )}
          </div>

          {/* Drawer Footer */}
          {!orderSuccessId && items.length > 0 && (
            <div className="p-6 border-t border-gold-400/15 bg-surfaceLight/80 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="uppercase tracking-widest text-neutral-400 text-xs">Subtotal</span>
                <span className="font-serif text-xl font-bold text-gold-300">{formattedTotal}</span>
              </div>

              {!showCheckout ? (
                <button
                  type="button"
                  onClick={() => setShowCheckout(true)}
                  className="w-full py-3.5 rounded-lg bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-obsidian text-xs font-semibold uppercase tracking-[0.2em] shadow-gold hover:shadow-goldGlow transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitOrder}
                  className="w-full py-3.5 rounded-lg bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-obsidian text-xs font-semibold uppercase tracking-[0.2em] shadow-gold hover:shadow-goldGlow transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Finalizing Order...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm Acquisition ({formattedTotal})</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
