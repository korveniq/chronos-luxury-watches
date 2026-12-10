'use client';

import React from 'react';
import { ArrowDown, Sparkles, Compass, Award } from 'lucide-react';

export default function Hero() {
  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#0B0D10] pt-24 pb-16 px-4 sm:px-6 lg:px-8 border-b border-white/5">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-20 right-10 w-[450px] h-[450px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-5xl mx-auto text-center z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-amber-400/30 text-amber-300 text-xs tracking-widest uppercase mb-8 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Haute Horlogerie Geneva & Vallee de Joux</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif text-white tracking-tight leading-[1.1] mb-6">
          Timeless Precision <br />
          <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
            On Your Wrist
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-lg text-neutral-400 leading-relaxed font-light mb-10">
          Discover a private gallery of rare Swiss horological marvels. Every timepiece is meticulously certified, vault-inspected, and delivered with unconditional authenticity.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button
            onClick={scrollToCatalog}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-black font-semibold text-sm hover:from-amber-300 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20"
          >
            Explore Masterpieces
          </button>
          <a
            href="/admin"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/[0.03] border border-white/10 text-white font-medium text-sm hover:bg-white/[0.08] hover:border-amber-400/40 transition-all"
          >
            Concierge Admin Vault
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-10 border-t border-white/5 text-left">
          <div>
            <div className="text-2xl font-serif text-white font-semibold">100%</div>
            <div className="text-xs text-neutral-400 mt-1">Certified Authentic</div>
          </div>
          <div>
            <div className="text-2xl font-serif text-white font-semibold">40-Point</div>
            <div className="text-xs text-neutral-400 mt-1">Escapement Inspection</div>
          </div>
          <div>
            <div className="text-2xl font-serif text-white font-semibold">5 Years</div>
            <div className="text-xs text-neutral-400 mt-1">Comprehensive Warranty</div>
          </div>
          <div>
            <div className="text-2xl font-serif text-white font-semibold">Armored</div>
            <div className="text-xs text-neutral-400 mt-1">Worldwide Escort Transit</div>
          </div>
        </div>
      </div>
    </section>
  );
}
