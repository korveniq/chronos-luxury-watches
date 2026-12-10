'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useCart } from '@/lib/cart';
import type { Watch } from '@/lib/types';
import { ArrowLeft, Check, Shield, Truck, RefreshCcw, ShoppingBag, Sparkles } from 'lucide-react';

export default function WatchDetailPage() {
  const params = useParams();
  const id = Number(params?.id);
  const [watch, setWatch] = useState<Watch | null>(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const { addItem, toggleCart } = useCart();

  useEffect(() => {
    if (!id) return;
    api
      .getWatchById(id)
      .then(setWatch)
      .catch(() => setWatch(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!watch) return;
    addItem(watch, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    toggleCart();
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-24 min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!watch) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-32 text-center">
        <h2 className="text-2xl font-serif text-white mb-2">Timepiece Not Found</h2>
        <p className="text-sm text-neutral-400 mb-6">The referenced timepiece is currently unavailable or has been acquired.</p>
        <Link
          href="/#catalog"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-400 text-black font-medium hover:bg-amber-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        href="/#catalog"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-neutral-400 hover:text-amber-400 mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Collection
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        {/* Left: Watch Visual Stage */}
        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-8 flex items-center justify-center group">
          <div className="absolute inset-0 bg-radial-gradient from-amber-400/10 via-transparent to-transparent opacity-60 pointer-events-none" />
          <div className="relative w-full aspect-[4/5] max-h-[560px]">
            <Image
              src={watch.image_url || 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=900&q=80'}
              alt={`${watch.brand} ${watch.name}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover rounded-xl transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          {watch.featured && (
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs flex items-center gap-1.5 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" /> Featured Reference
            </div>
          )}
        </div>

        {/* Right: Specifications & Acquisition */}
        <div className="flex flex-col">
          <div className="mb-6">
            <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-2">{watch.brand}</p>
            <h1 className="text-3xl sm:text-4xl font-serif text-white tracking-tight mb-4">{watch.name}</h1>
            <div className="text-3xl font-serif text-amber-300 mb-6">
              ${Number(watch.price).toLocaleString('en-US')}
            </div>
            <p className="text-neutral-400 leading-relaxed text-sm sm:text-base">{watch.description}</p>
          </div>

          {/* Specifications Grid */}
          <div className="border-t border-b border-white/10 py-6 my-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block mb-1">Caliber</span>
              <span className="text-sm text-white font-medium">{watch.movement}</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block mb-1">Case Material</span>
              <span className="text-sm text-white font-medium">{watch.material}</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block mb-1">Diameter</span>
              <span className="text-sm text-white font-medium">{watch.diameter_mm} mm</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block mb-1">Water Resist.</span>
              <span className="text-sm text-white font-medium">{watch.water_resistance_m} m</span>
            </div>
          </div>

          {/* Stock & Purchase Button */}
          <div className="flex items-center gap-3 mb-6">
            <span className={`w-2.5 h-2.5 rounded-full ${watch.stock > 0 ? 'bg-emerald-400' : 'bg-rose-400'}`} />
            <span className="text-xs text-neutral-400">
              {watch.stock > 0 ? `In Stock: ${watch.stock} piece(s) available in vault` : 'Currently Reserved'}
            </span>
          </div>

          <button
            disabled={watch.stock <= 0}
            onClick={handleAddToCart}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-black font-semibold text-base flex items-center justify-center gap-2 hover:from-amber-300 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-40 disabled:cursor-not-allowed group"
          >
            {added ? (
              <>
                <Check className="w-5 h-5" /> Added to Collection
              </>
            ) : (
              <>
                <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" /> Acquire This Timepiece
              </>
            )}
          </button>

          {/* Security & Vault Delivery Assurance */}
          <div className="mt-8 space-y-3 pt-6 border-t border-white/5 text-xs text-neutral-400">
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Includes Original Manufacturer Certificate & Box</span>
            </div>
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Complimentary Armored Courier with Private Escort</span>
            </div>
            <div className="flex items-center gap-3">
              <RefreshCcw className="w-4 h-4 text-amber-400 shrink-0" />
              <span>14-day vault return privilege with full escrow protection</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
