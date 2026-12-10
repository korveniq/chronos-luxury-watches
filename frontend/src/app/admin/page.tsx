'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { Watch, Order, DashboardStats, MovementType, MaterialType, OrderStatus } from '@/lib/types';
import {
  LayoutDashboard,
  Watch as WatchIcon,
  ShoppingBag,
  Plus,
  Trash2,
  DollarSign,
  AlertTriangle,
  Package,
  CheckCircle2,
  Lock,
  LogOut,
  ArrowLeft,
  TrendingUp,
} from 'lucide-react';

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('admin@chronos.com');
  const [password, setPassword] = useState('admin12345');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<'dashboard' | 'watches' | 'orders'>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [watches, setWatches] = useState<Watch[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formBrand, setFormBrand] = useState('Rolex');
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState(15000);
  const [formMovement, setFormMovement] = useState<MovementType>('Automatic');
  const [formMaterial, setFormMaterial] = useState<MaterialType>('Steel');
  const [formDiameter, setFormDiameter] = useState(41);
  const [formWater, setFormWater] = useState(100);
  const [formStock, setFormStock] = useState(3);
  const [formImage, setFormImage] = useState('https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=900&q=80');
  const [formFeatured, setFormFeatured] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('chronos_admin_token');
    if (saved) setToken(saved);
  }, []);

  const loadData = async (tok: string) => {
    setLoading(true);
    try {
      const [s, w, o] = await Promise.all([
        api.getStats(),
        api.getWatches({ limit: 100 }),
        api.getOrders(),
      ]);
      setStats(s);
      setWatches(w.items);
      setOrders(o);
    } catch (err: any) {
      if (err?.message?.includes('401') || err?.message?.includes('token')) {
        setToken(null);
        localStorage.removeItem('chronos_admin_token');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadData(token);
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.login(email, password);
      setToken(res.token);
      localStorage.setItem('chronos_admin_token', res.token);
    } catch (err: any) {
      setLoginError(err?.message || 'Invalid credentials');
    }
  };

  const handleLogout = () => {
    api.logout();
    setToken(null);
    localStorage.removeItem('chronos_admin_token');
  };

  const handleDeleteWatch = async (id: number) => {
    if (!token || !confirm('Permanently remove this timepiece from vault?')) return;
    try {
      await api.deleteWatch(id);
      setWatches((prev) => prev.filter((w) => w.id !== id));
    } catch (err: any) {
      alert(err?.message || 'Failed to delete');
    }
  };

  const handleCreateWatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const newWatch = await api.createWatch(
        {
          brand: formBrand,
          name: formName,
          description: formDescription,
          price: Number(formPrice),
          movement: formMovement,
          material: formMaterial,
          diameter_mm: Number(formDiameter),
          water_resistance_m: Number(formWater),
          image_url: formImage,
          stock: Number(formStock),
          featured: formFeatured,
        }
      );
      setWatches([newWatch, ...watches]);
      setIsAddModalOpen(false);
      setFormName('');
      setFormDescription('');
    } catch (err: any) {
      alert(err?.message || 'Failed to create timepiece');
    }
  };

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    if (!token) return;
    try {
      await api.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    } catch (err: any) {
      alert(err?.message || 'Failed to update order');
    }
  };

  // Unauthenticated login view
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#0B0D10]">
        <div className="w-full max-w-md p-8 rounded-2xl bg-[#13161C] border border-white/10 shadow-2xl">
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-full bg-amber-400/10 text-amber-400 mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-serif text-white">Chronos Concierge Vault</h1>
            <p className="text-xs text-neutral-400 mt-1">Authorized Personnel & Admin Access Only</p>
          </div>

          {loginError && (
            <div className="p-3 mb-4 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs text-center">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-neutral-400 block mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
                required
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-neutral-400 block mb-1.5">Security Key / Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 text-black font-semibold text-sm hover:from-amber-300 hover:to-amber-400 transition-all shadow-lg shadow-amber-500/20"
            >
              Unlock Vault
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-neutral-500 hover:text-amber-400 transition-colors">
              ← Return to Main Boutique
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#E2E8F0]">
      {/* Top Header */}
      <header className="border-b border-white/10 bg-[#13161C]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 text-xs uppercase tracking-widest text-neutral-400 hover:text-amber-400 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Storefront
            </Link>
            <div className="h-4 w-px bg-white/10" />
            <span className="font-serif text-lg tracking-wider text-white font-semibold flex items-center gap-2">
              <span className="text-amber-400">CHRONOS</span> ADMIN VAULT
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs text-neutral-400 hidden sm:block">
              Signed in as <span className="text-amber-400">{email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs text-neutral-400 hover:text-rose-400 hover:border-rose-400/30 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-8">
          <button
            onClick={() => setTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
              tab === 'dashboard'
                ? 'bg-amber-400/10 text-amber-300 border border-amber-400/30 font-medium'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Overview
          </button>
          <button
            onClick={() => setTab('watches')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
              tab === 'watches'
                ? 'bg-amber-400/10 text-amber-300 border border-amber-400/30 font-medium'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <WatchIcon className="w-4 h-4" /> Timepieces ({watches.length})
          </button>
          <button
            onClick={() => setTab('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
              tab === 'orders'
                ? 'bg-amber-400/10 text-amber-300 border border-amber-400/30 font-medium'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Orders ({orders.length})
          </button>
        </div>

        {/* TAB 1: DASHBOARD OVERVIEW */}
        {tab === 'dashboard' && stats && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-6 rounded-xl bg-[#13161C] border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
                  <span>Total Revenue</span>
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-3xl font-serif text-white font-medium">
                  ${Number(stats.totals.revenue || 0).toLocaleString('en-US')}
                </div>
                <span className="text-[11px] text-emerald-400 mt-2 block flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Settled Orders
                </span>
              </div>
              <div className="p-6 rounded-xl bg-[#13161C] border border-white/5">
                <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
                  <span>Total Orders</span>
                  <ShoppingBag className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-3xl font-serif text-white font-medium">{stats.totals.orders}</div>
                <span className="text-[11px] text-amber-400/80 mt-2 block">
                  {stats.totals.pending} pending delivery
                </span>
              </div>
              <div className="p-6 rounded-xl bg-[#13161C] border border-white/5">
                <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
                  <span>Active References</span>
                  <Package className="w-4 h-4 text-blue-400" />
                </div>
                <div className="text-3xl font-serif text-white font-medium">{stats.totals.watches}</div>
                <span className="text-[11px] text-neutral-500 mt-2 block">Across 6 luxury houses</span>
              </div>
              <div className="p-6 rounded-xl bg-[#13161C] border border-white/5">
                <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
                  <span>Low Stock Alert</span>
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-3xl font-serif text-rose-400 font-medium">{stats.totals.low_stock}</div>
                <span className="text-[11px] text-neutral-500 mt-2 block">≤ 2 pieces left</span>
              </div>
            </div>

            {/* Daily Trend & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Orders */}
              <div className="lg:col-span-2 p-6 rounded-xl bg-[#13161C] border border-white/5">
                <h3 className="font-serif text-lg text-white mb-4">Recent Acquisitions</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/5 text-neutral-500 text-xs uppercase tracking-wider">
                        <th className="pb-3">Order ID</th>
                        <th className="pb-3">Client</th>
                        <th className="pb-3">Total</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {stats.recent.map((r) => (
                        <tr key={r.id}>
                          <td className="py-3 text-neutral-400 font-mono text-xs">#{r.id}</td>
                          <td className="py-3 text-white font-medium">{r.customer_name}</td>
                          <td className="py-3 text-amber-300 font-serif">${Number(r.total).toLocaleString('en-US')}</td>
                          <td className="py-3">
                            <span
                              className={`px-2 py-0.5 rounded text-xs ${
                                r.status === 'Delivered'
                                  ? 'bg-emerald-400/10 text-emerald-300'
                                  : r.status === 'Shipped'
                                  ? 'bg-blue-400/10 text-blue-300'
                                  : 'bg-amber-400/10 text-amber-300'
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Top Maisons by Revenue */}
              <div className="p-6 rounded-xl bg-[#13161C] border border-white/5">
                <h3 className="font-serif text-lg text-white mb-4">Top Maisons by Volume</h3>
                <div className="space-y-4">
                  {stats.topBrands.map((b) => (
                    <div key={b.brand} className="flex items-center justify-between text-sm">
                      <span className="text-neutral-300 font-medium">{b.brand}</span>
                      <span className="text-amber-400 font-serif">${Number(b.revenue).toLocaleString('en-US')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WATCHES MANAGEMENT */}
        {tab === 'watches' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif text-white">Vault Inventory</h2>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-400 text-black font-semibold text-sm hover:bg-amber-300 transition-all"
              >
                <Plus className="w-4 h-4" /> Add New Timepiece
              </button>
            </div>

            <div className="rounded-xl bg-[#13161C] border border-white/5 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.02] text-neutral-400 text-xs uppercase tracking-wider">
                      <th className="py-3.5 px-4">Maison & Model</th>
                      <th className="py-3.5 px-4">Movement</th>
                      <th className="py-3.5 px-4">Material</th>
                      <th className="py-3.5 px-4">Price</th>
                      <th className="py-3.5 px-4">Stock</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {watches.map((w) => (
                      <tr key={w.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-white">{w.brand}</div>
                          <div className="text-xs text-neutral-400">{w.name}</div>
                        </td>
                        <td className="py-3.5 px-4 text-neutral-300">{w.movement}</td>
                        <td className="py-3.5 px-4 text-neutral-300">{w.material}</td>
                        <td className="py-3.5 px-4 font-serif text-amber-300">${Number(w.price).toLocaleString('en-US')}</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-xs px-2 py-0.5 rounded ${w.stock <= 2 ? 'bg-rose-500/10 text-rose-300' : 'text-neutral-300'}`}>
                            {w.stock} in vault
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDeleteWatch(w.id)}
                            className="p-1.5 rounded hover:bg-rose-500/10 text-neutral-400 hover:text-rose-400 transition-colors"
                            title="Delete Timepiece"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS MANAGEMENT */}
        {tab === 'orders' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif text-white">Client Orders & Acquisitions</h2>
            </div>

            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="p-6 rounded-xl bg-[#13161C] border border-white/5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm text-neutral-400">Order #{o.id}</span>
                        <span className="text-xs text-neutral-500">{new Date(o.created_at).toLocaleString()}</span>
                      </div>
                      <div className="text-sm text-white font-medium mt-1">
                        {o.customer_name} <span className="text-neutral-500">({o.customer_email})</span>
                      </div>
                      <div className="text-xs text-neutral-400 mt-0.5">Delivery: {o.address}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-xs text-neutral-400">Total Amount</div>
                        <div className="text-xl font-serif text-amber-300">${Number(o.total).toLocaleString('en-US')}</div>
                      </div>
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                        className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-1">
                    {o.items?.map((item, idx) => (
                      <div key={idx} className="text-xs flex items-center justify-between text-neutral-300 py-1">
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-serif text-amber-400/90">${Number(item.price).toLocaleString('en-US')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ADD WATCH MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#13161C] border border-white/10 rounded-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-serif text-white mb-6">Add New Masterpiece</h3>
            <form onSubmit={handleCreateWatch} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase text-neutral-400 block mb-1">Maison / Brand</label>
                  <input
                    type="text"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs uppercase text-neutral-400 block mb-1">Model Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Submariner Date"
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase text-neutral-400 block mb-1">Description</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs uppercase text-neutral-400 block mb-1">Price ($)</label>
                  <input
                    type="number"
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs uppercase text-neutral-400 block mb-1">Movement</label>
                  <select
                    value={formMovement}
                    onChange={(e) => setFormMovement(e.target.value as MovementType)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                    <option value="Quartz">Quartz</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs uppercase text-neutral-400 block mb-1">Material</label>
                  <select
                    value={formMaterial}
                    onChange={(e) => setFormMaterial(e.target.value as MaterialType)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                  >
                    <option value="Gold">Gold</option>
                    <option value="Steel">Steel</option>
                    <option value="Titanium">Titanium</option>
                    <option value="Platinum">Platinum</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs uppercase text-neutral-400 block mb-1">Diameter (mm)</label>
                  <input
                    type="number"
                    value={formDiameter}
                    onChange={(e) => setFormDiameter(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase text-neutral-400 block mb-1">Water (m)</label>
                  <input
                    type="number"
                    value={formWater}
                    onChange={(e) => setFormWater(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase text-neutral-400 block mb-1">Stock</label>
                  <input
                    type="number"
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase text-neutral-400 block mb-1">Image URL</label>
                <input
                  type="url"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formFeatured}
                  onChange={(e) => setFormFeatured(e.target.checked)}
                  className="rounded border-white/20"
                />
                <label htmlFor="featured" className="text-sm text-neutral-300">
                  Highlight as Featured Reference
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-white/10 text-sm text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-400 text-black font-semibold text-sm hover:bg-amber-300 transition-colors"
                >
                  Save Reference
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
