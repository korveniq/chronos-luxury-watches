import React from 'react';
import Link from 'next/link';
import { Shield, Truck, Award, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B0D10] border-t border-white/5 text-neutral-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="md:col-span-2">
            <Link href="/" className="font-serif text-2xl tracking-widest text-white font-semibold flex items-center gap-2 mb-4">
              <span className="text-amber-400">CHRONOS</span>
            </Link>
            <p className="text-sm text-neutral-400 max-w-md leading-relaxed mb-6">
              Geneva-curated luxury timepieces for discerning collectors. Authorized provenance, certified authenticity, and white-glove armored logistics worldwide.
            </p>
            <div className="flex items-center gap-3 text-xs text-amber-400/80">
              <Sparkles className="w-4 h-4" />
              <span>Bespoke Horological Concierge Service</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-widest text-white font-semibold mb-4">The Maisons</h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li><Link href="/#catalog" className="hover:text-amber-400 transition-colors">Rolex</Link></li>
              <li><Link href="/#catalog" className="hover:text-amber-400 transition-colors">Patek Philippe</Link></li>
              <li><Link href="/#catalog" className="hover:text-amber-400 transition-colors">Audemars Piguet</Link></li>
              <li><Link href="/#catalog" className="hover:text-amber-400 transition-colors">Omega</Link></li>
              <li><Link href="/#catalog" className="hover:text-amber-400 transition-colors">Cartier</Link></li>
              <li><Link href="/#catalog" className="hover:text-amber-400 transition-colors">Vacheron Constantin</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-widest text-white font-semibold mb-4">Vault & Services</h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li><Link href="/admin" className="hover:text-amber-400 transition-colors">Admin Concierge</Link></li>
              <li><span className="text-neutral-500">Authentication Protocol</span></li>
              <li><span className="text-neutral-500">Armored Transit</span></li>
              <li><span className="text-neutral-500">5-Year Global Warranty</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} CHRONOS Haute Horlogerie. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Geneva • Zurich • Dubai • London</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
