import { LogOut, Package, User as UserIcon, Heart } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';
import type { Order, Product } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

export function AccountPage() {
  const { lang, t } = useLanguage();
  const { user, setUser, logout } = useAuth();
  const { wishlistIds } = useWishlist();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<'profile' | 'orders' | 'wishlist'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone);
      setCity(user.city);
      setAddress(user.address);
      api.getMyOrders().then((res) => setOrders(res.orders)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      api.getWishlist().then((res) => setWishlistProducts(res.products)).catch(() => {});
    }
  }, [user, wishlistIds]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        setUser(res.user);
      } else {
        const res = await api.register({ fullName, email, phone, password, city, address });
        setUser(res.user);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      const res = await api.updateProfile({ fullName, phone, city, address });
      setUser(res.user);
      setProfileMsg(t.account.savedSuccess);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-[#C8B99F]/60 p-8 space-y-6">
          <div className="text-center space-y-1">
            <span className="text-xs uppercase tracking-[0.2em] text-[#B49A70] font-semibold">
              MADKOUR | مدكور
            </span>
            <h1 className="text-2xl font-semibold text-[#252422]">
              {mode === 'login' ? t.account.loginTitle : t.account.registerTitle}
            </h1>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 px-3.5 py-2.5 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#252422]/80 mb-1">
                    {t.account.fullName}
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252422]/80 mb-1">
                    {t.account.phone}
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#252422]/80 mb-1">
                {t.account.email}
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#252422]/80 mb-1">
                {t.account.password}
              </label>
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] text-xs uppercase tracking-wider font-semibold"
            >
              {mode === 'login' ? t.account.signIn : t.account.createAccount}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            className="w-full text-center text-xs text-[#B49A70] hover:text-[#252422]"
          >
            {mode === 'login' ? t.account.switchToRegister : t.account.switchToLogin}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="bg-white border border-[#C8B99F]/60 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider text-[#B49A70] font-semibold">
            {user.role === 'admin' ? 'Administrator' : 'MADKOUR Client'}
          </span>
          <h1 className="text-2xl font-semibold text-[#252422]">{user.fullName}</h1>
          <p className="text-xs text-[#252422]/65">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 bg-[#B49A70] text-[#252422] text-xs font-semibold uppercase tracking-wider"
            >
              {t.nav.admin}
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#C8B99F] text-xs font-medium hover:border-[#252422]"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#C8B99F]/40 pb-4">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 border ${
            tab === 'orders' ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]' : 'bg-white border-[#C8B99F]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>{t.account.ordersTab}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('wishlist')}
          className={`px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 border ${
            tab === 'wishlist' ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]' : 'bg-white border-[#C8B99F]'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>{t.account.wishlistTab}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 border ${
            tab === 'profile' ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]' : 'bg-white border-[#C8B99F]'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>{t.account.profileTab}</span>
        </button>
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-[#C8B99F]/50 p-10 text-center text-sm text-[#252422]/70">
              {t.account.noOrders}
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="bg-white border border-[#C8B99F]/50 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C8B99F]/30 pb-3">
                  <div>
                    <strong className="text-sm text-[#252422]">{ord.orderNumber}</strong>
                    <span className="text-xs text-[#252422]/60 ms-3">{formatDate(ord.createdAt, lang)}</span>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 bg-[#F5F1E9] border border-[#C8B99F] text-[#252422]">
                    {t.tracking.statusSteps[ord.status]}
                  </span>
                </div>
                <div className="space-y-1 text-xs text-[#252422]/75">
                  {ord.items.map((it) => (
                    <div key={it.id} className="flex justify-between">
                      <span>
                        {lang === 'ar' ? it.productNameAr : it.productNameEn} ({it.boxesCount} {t.product.boxes})
                      </span>
                      <span>{formatCurrency(it.lineTotal, lang)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#C8B99F]/25 text-sm font-semibold">
                  <Link to={`/track-order?orderNumber=${ord.orderNumber}`} className="text-xs text-[#B49A70] underline">
                    {t.confirmation.trackBtn}
                  </Link>
                  <span>{formatCurrency(ord.total, lang)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div>
          {wishlistProducts.length === 0 ? (
            <div className="bg-white border border-[#C8B99F]/50 p-10 text-center text-sm text-[#252422]/70">
              {t.account.noWishlist}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white border border-[#C8B99F]/60 p-6 max-w-xl space-y-4">
          {profileMsg && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-3.5 py-2 text-xs">
              {profileMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium mb-1">{t.account.fullName}</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t.account.phone}</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t.account.city}</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t.account.address}</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#252422] text-[#F5F1E9] text-xs uppercase tracking-wider font-semibold"
          >
            {t.account.saveProfile}
          </button>
        </form>
      )}
    </div>
  );
}
