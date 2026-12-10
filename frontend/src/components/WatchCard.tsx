'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Check, Sparkles, Eye } from 'lucide-react';
import type { Watch } from '../lib/types';
import { useCart } from '../lib/cart';

interface WatchCardProps {
  watch: Watch;
}

export default function WatchCard({ watch }: WatchCardProps) {
  const { addItem } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(watch, 1);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1800);
  };

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(watch.price);

  // Movement badge color styling
  const getMovementBadge = (movement: string) => {
    switch (movement?.toLowerCase()) {
      case 'automatic':
        return 'bg-gradient-to-r from-gold-400/20 to-gold-500/20 border-gold-400/50 text-gold-300';
      case 'manual':
        return 'bg-gradient-to-r from-amber-400/20 to-yellow-500/20 border-amber-400/50 text-amber-200';
      case 'quartz':
        return 'bg-gradient-to-r from-emerald-400/20 to-teal-500/20 border-emerald-400/50 text-emerald-300';
      default:
        return 'bg-surfaceLight/80 border-gold-400/30 text-gold-300';
    }
  };

  const fallbackImage =
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="group relative flex flex-col justify-between rounded-xl bg-surface/90 border border-gold-400/15 hover:border-gold-400/50 backdrop-blur-md overflow-hidden transition-all duration-500 hover:shadow-[0_15px_35px_-5px_rgba(0,0,0,0.9),0_0_20px_rgba(228,184,73,0.18)] hover:-translate-y-1.5">
      {/* Top Image Showcase with Zoom */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-surfaceLight/60 to-surface/90 flex items-center justify-center p-6">
        {/* Movement Gold Badge */}
        <div className="absolute top-3 left-3 z-10">
          <span
            className={`inline-flex items-center space-x-1 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest rounded-full border backdrop-blur-md ${
              getMovementBadge(watch.movement)
            }`}
          >
            <Sparkles className="w-3 h-3 text-gold-400 mr-1" />
            <span>{watch.movement}</span>
          </span>
        </div>

        {/* Featured Tag */}
        {watch.featured && (
          <div className="absolute top-3 right-3 z-10">
            <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-gold-400 text-obsidian rounded-sm shadow-gold">
              Signature
            </span>
          </div>
        )}

        {/* Hover zoom image */}
        <img
          src={imgError || !watch.image_url ? fallbackImage : watch.image_url}
          alt={`${watch.brand} ${watch.name}`}
          onError={() => setImgError(true)}
          className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-110 drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]"
        />

        {/* Quick view overlay link */}
        <Link
          href={`/watch/${watch.id}`}
          className="absolute inset-0 bg-obsidian/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10 backdrop-blur-[2px]"
          aria-label={`View ${watch.name} details`}
        >
          <span className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-obsidian/80 border border-gold-400/40 text-gold-200 text-xs uppercase tracking-wider font-medium transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-gold-400 hover:text-obsidian">
            <Eye className="w-3.5 h-3.5" />
            <span>Inspect Piece</span>
          </span>
        </Link>
      </div>

      {/* Content & Details */}
      <div className="p-5 flex flex-col flex-1 justify-between bg-surface/40">
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs tracking-widest uppercase text-gold-400/80 mb-1">
            <span className="font-medium">{watch.brand}</span>
            {watch.diameter_mm && (
              <span className="text-neutral-500 text-[11px]">{watch.diameter_mm} mm</span>
            )}
          </div>

          <h3 className="font-serif text-lg font-bold text-white group-hover:text-gold-200 transition-colors duration-200 truncate">
            <Link href={`/watch/${watch.id}`}>{watch.name}</Link>
          </h3>

          <p className="text-xs text-neutral-400 line-clamp-2 mt-1.5 leading-relaxed">
            {watch.description || 'Mastercrafted Swiss horology engineered with hand-finished bevels.'}
          </p>
        </div>

        {/* Price and Cart Button */}
        <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-neutral-400">Valuation</span>
            <span className="font-serif text-lg font-semibold text-gold-300 drop-shadow-sm">
              {formattedPrice}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={watch.stock <= 0}
            className={`relative overflow-hidden inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
              watch.stock <= 0
                ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700'
                : isAdded
                ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)] border border-emerald-400'
                : 'bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-obsidian shadow-gold hover:shadow-goldGlow hover:scale-102 active:scale-98'
            }`}
          >
            {watch.stock <= 0 ? (
              <span>Sold Out</span>
            ) : isAdded ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.5] animate-scaleUp" />
                <span>Acquired</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Acquire</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
