'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Menu, X, Shield, Sparkles } from 'lucide-react';
import { useCart } from '../lib/cart';

export default function Navbar() {
  const { totalItems, toggleCart } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Collection', href: '#collection' },
    { label: 'Heritage', href: '#heritage' },
    { label: 'Bespoke', href: '#bespoke' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-obsidian/90 backdrop-blur-md border-b border-gold-400/20 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.8)]'
          : 'bg-gradient-to-b from-obsidian/90 via-obsidian/60 to-transparent backdrop-blur-sm py-5 border-b border-gold-400/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link
            href="/"
            aria-label="CHRONOS - Home"
            className="group flex items-center shrink-0 rounded-sm transition-opacity duration-300 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400"
          >
            <Image
              src="/chronos-logo.svg"
              alt=""
              width={500}
              height={120}
              priority
              className="h-10 sm:h-12 w-auto max-w-none"
            />
            <span className="hidden lg:inline-block text-[9px] uppercase tracking-widest text-gold-400/70 font-sans border-l border-gold-400/30 pl-2 ml-1">
              Genève
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="relative text-xs uppercase tracking-[0.2em] text-neutral-300 hover:text-gold-300 transition-colors duration-200 py-1 group"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-gradient-to-r from-gold-400 to-gold-200 transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-4 sm:space-x-5">
            {/* Admin Portal Button */}
            <Link
              href="/admin"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium tracking-wider uppercase rounded-full border border-gold-400/30 bg-surface/60 text-gold-300 hover:bg-gold-400/15 hover:border-gold-400 transition-all duration-200 hover:shadow-[0_0_15px_rgba(228,184,73,0.25)]"
            >
              <Shield className="w-3.5 h-3.5 text-gold-400" />
              <span className="hidden sm:inline">Admin</span>
            </Link>

            {/* Shopping Bag Button with Badge */}
            <button
              type="button"
              onClick={toggleCart}
              aria-label="Shopping Bag"
              className="relative p-2.5 rounded-full text-neutral-200 hover:text-gold-300 bg-surface/50 border border-gold-400/20 hover:border-gold-400/60 hover:bg-surface transition-all duration-200 group"
            >
              <ShoppingBag className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold text-obsidian bg-gradient-to-r from-gold-300 to-gold-500 rounded-full shadow-[0_0_10px_rgba(228,184,73,0.7)] animate-pulse">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-300 hover:text-gold-300 md:hidden transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-obsidian/95 backdrop-blur-xl border-b border-gold-400/20 px-6 py-6 transition-all duration-300 animate-fadeIn">
          <div className="flex flex-col space-y-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm uppercase tracking-[0.2em] text-neutral-300 hover:text-gold-300 py-2 border-b border-neutral-800/60 flex items-center justify-between"
              >
                <span>{link.label}</span>
                <Sparkles className="w-3 h-3 text-gold-400 opacity-60" />
              </a>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center justify-center space-x-2 w-full py-2.5 mt-2 text-xs font-semibold uppercase tracking-widest text-obsidian bg-gradient-to-r from-gold-300 to-gold-500 rounded-md shadow-gold hover:opacity-95 transition-opacity"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Management</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
