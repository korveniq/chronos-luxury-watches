'use client';

import React, { useEffect, useState } from 'react';
import Hero from '@/components/Hero';
import WatchCard from '@/components/WatchCard';
import { api } from '@/lib/api';
import type { Watch, WatchMeta, MovementType, MaterialType } from '@/lib/types';
import { Search, SlidersHorizontal, Sparkles, ShieldCheck, Truck, Clock } from 'lucide-react';

export default function HomePage() {
  const [watches, setWatches] = useState<Watch[]>([]);
  const [meta, setMeta] = useState<WatchMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedMovement, setSelectedMovement] = useState<string>('');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('');
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    api.getWatchMeta().then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .getWatches({
          q: search || undefined,
          brand: selectedBrand || undefined,
          movement: selectedMovement || undefined,
          material: selectedMaterial || undefined,
          sort,
          page,
          limit: 8,
        })
        .then((res) => {
          setWatches(res.items);
          setTotalPages(res.pages);
          setTotalCount(res.total);
        })
        .catch(() => {
          setWatches([]);
        })
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [search, selectedBrand, selectedMovement, selectedMaterial, sort, page]);

  return (
    <div className="min-h-screen">
      <Hero />

      {/* Catalog Anchor */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header & Filter Controls */}
        <div className="flex flex-col gap-6 mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-1">The Collection</p>
              <h2 className="text-3xl sm:text-4xl font-serif text-white">Exquisite Timepieces</h2>
            </div>
            <div className="text-sm text-neutral-400">
              Showing <span className="text-amber-400 font-semibold">{totalCount}</span> masterworks
            </div>
          </div>

          {/* Search and Quick Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="relative md:col-span-2">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search reference, brand, or model..."
                className="w-full pl-11 pr-4 py-3 bg-[#13161C] border border-white/10 rounded-lg text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400/50 transition-colors"
              />
            </div>

            {/* Brand Dropdown */}
            <div>
              <select
                value={selectedBrand}
                onChange={(e) => {
                  setSelectedBrand(e.target.value);
                  setPage(1);
                }}
                className="w-full px-4 py-3 bg-[#13161C] border border-white/10 rounded-lg text-sm text-neutral-300 focus:outline-none focus:border-amber-400/50 transition-colors"
              >
                <option value="">All Maisons / Brands</option>
                {meta?.brands?.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown */}
            <div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as any)}
                className="w-full px-4 py-3 bg-[#13161C] border border-white/10 rounded-lg text-sm text-neutral-300 focus:outline-none focus:border-amber-400/50 transition-colors"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Pill Filters for Movement & Material */}
          <div className="flex flex-wrap gap-2 pt-2 items-center text-xs">
            <span className="text-neutral-500 flex items-center gap-1 mr-2">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
            </span>
            {['Automatic', 'Manual', 'Quartz'].map((m) => (
              <button
                key={m}
                onClick={() => {
                  setSelectedMovement(selectedMovement === m ? '' : m);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-full border transition-all ${
                  selectedMovement === m
                    ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                    : 'bg-white/[0.02] text-neutral-400 border-white/5 hover:border-white/15'
                }`}
              >
                {m}
              </button>
            ))}
            <div className="h-4 w-px bg-white/10 mx-1" />
            {['Gold', 'Steel', 'Titanium', 'Platinum'].map((mat) => (
              <button
                key={mat}
                onClick={() => {
                  setSelectedMaterial(selectedMaterial === mat ? '' : mat);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-full border transition-all ${
                  selectedMaterial === mat
                    ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                    : 'bg-white/[0.02] text-neutral-400 border-white/5 hover:border-white/15'
                }`}
              >
                {mat}
              </button>
            ))}
            {(selectedBrand || selectedMovement || selectedMaterial || search) && (
              <button
                onClick={() => {
                  setSelectedBrand('');
                  setSelectedMovement('');
                  setSelectedMaterial('');
                  setSearch('');
                  setPage(1);
                }}
                className="text-neutral-500 hover:text-amber-400 underline ml-2 transition-colors"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Grid or Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-96 rounded-xl bg-white/[0.02] border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : watches.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-3 opacity-60" />
            <h3 className="text-xl font-serif text-white mb-1">No timepieces match your criteria</h3>
            <p className="text-sm text-neutral-400 mb-4">Try expanding your price range or clearing movement/brand filters.</p>
            <button
              onClick={() => {
                setSelectedBrand('');
                setSelectedMovement('');
                setSelectedMaterial('');
                setSearch('');
              }}
              className="px-5 py-2 rounded-lg bg-amber-400/10 text-amber-400 border border-amber-400/30 text-sm hover:bg-amber-400/20 transition-all"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {watches.map((w) => (
              <WatchCard key={w.id} watch={w} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-12">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 text-sm rounded-lg border border-white/10 disabled:opacity-30 disabled:cursor-not-allowed hover:border-amber-400/50 transition-colors text-white"
            >
              Previous
            </button>
            <span className="text-sm text-neutral-400 px-3">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2 text-sm rounded-lg border border-white/10 disabled:opacity-30 disabled:cursor-not-allowed hover:border-amber-400/50 transition-colors text-white"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* Value Propositions */}
      <section className="border-t border-white/5 bg-[#0e1117] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4 p-6 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-3 rounded-lg bg-amber-400/10 text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-white font-medium mb-1">100% Certified Authentic</h4>
              <p className="text-sm text-neutral-400">Every timepiece undergoes a 40-point inspection by certified master horologists with manufacturer papers.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-6 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-3 rounded-lg bg-amber-400/10 text-amber-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-white font-medium mb-1">Armored Worldwide Delivery</h4>
              <p className="text-sm text-neutral-400">Fully insured, signature-required armored courier transit directly to your private residence or safe deposit box.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-6 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="p-3 rounded-lg bg-amber-400/10 text-amber-400">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-white font-medium mb-1">5-Year Global Warranty</h4>
              <p className="text-sm text-neutral-400">Comprehensive mechanical warranty covering movement calibration, escapement integrity, and waterproofing.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
