import { CreditCard, ShieldCheck, Truck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';
import { formatCurrency, formatNumber } from '../utils/format';

export function CheckoutPage() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'home_delivery' | 'showroom_pickup'>('home_delivery');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online_card'>('cod');
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName);
      setCustomerPhone((prev) => prev || user.phone);
      setCity((prev) => prev || user.city);
      setAddress((prev) => prev || user.address);
    }
  }, [user]);

  useEffect(() => {
    api
      .getPaymentConfig()
      .then((cfg) => setOnlinePaymentEnabled(cfg.onlinePaymentEnabled))
      .catch(() => {});
  }, []);

  const deliveryFee = deliveryMethod === 'showroom_pickup' ? 0 : subtotal >= 15000 ? 0 : 350;
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-[#252422]">{t.cart.emptyTitle}</h1>
        <Link
          to="/catalog"
          className="inline-block px-6 py-3 bg-[#252422] text-[#F5F1E9] text-xs uppercase tracking-wider"
        >
          {t.cart.browseCatalog}
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !customerPhone.trim() || !city.trim() || !address.trim()) {
      setError(lang === 'ar' ? 'يرجى استكمال جميع البيانات المطلوبة.' : 'Please complete all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createOrder({
        customerName,
        customerPhone,
        city,
        address,
        notes,
        deliveryMethod,
        paymentMethod,
        items: items.map((i) => ({
          productId: i.productId,
          selectedSize: i.selectedSize,
          boxesCount: i.boxesCount,
        })),
      });
      clearCart();
      navigate(`/order-confirmation/${res.order.orderNumber}`, { state: { order: res.order } });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#C8B99F]/50 pb-5">
        <h1 className="text-3xl font-semibold text-[#252422]">{t.checkout.title}</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {/* Customer Information */}
          <div className="bg-white border border-[#C8B99F]/50 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#252422]">{t.checkout.customerInfo}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#252422]/80 mb-1.5">
                  {t.checkout.fullName} *
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252422]/80 mb-1.5">
                  {t.checkout.phone} *
                </label>
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+2010..."
                  className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#252422]/80 mb-1.5">
                {t.checkout.city} *
              </label>
              <input
                required
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#252422]/80 mb-1.5">
                {t.checkout.address} *
              </label>
              <input
                required
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#252422]/80 mb-1.5">
                {t.checkout.notes}
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
              />
            </div>
          </div>

          {/* Delivery Method */}
          <div className="bg-white border border-[#C8B99F]/50 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#252422] flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#B49A70]" />
              <span>{t.checkout.deliveryMethod}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod('home_delivery')}
                className={`p-4 text-start border transition-colors ${
                  deliveryMethod === 'home_delivery'
                    ? 'border-[#252422] bg-[#F5F1E9]'
                    : 'border-[#C8B99F]/60 hover:border-[#252422]'
                }`}
              >
                <span className="block text-sm font-semibold text-[#252422]">{t.checkout.homeDelivery}</span>
                <span className="block text-xs text-[#252422]/65 mt-1">{t.checkout.homeDeliveryDesc}</span>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod('showroom_pickup')}
                className={`p-4 text-start border transition-colors ${
                  deliveryMethod === 'showroom_pickup'
                    ? 'border-[#252422] bg-[#F5F1E9]'
                    : 'border-[#C8B99F]/60 hover:border-[#252422]'
                }`}
              >
                <span className="block text-sm font-semibold text-[#252422]">{t.checkout.showroomPickup}</span>
                <span className="block text-xs text-[#252422]/65 mt-1">{t.checkout.showroomPickupDesc}</span>
              </button>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white border border-[#C8B99F]/50 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#252422] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#B49A70]" />
              <span>{t.checkout.paymentMethod}</span>
            </h2>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`w-full p-4 text-start border transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-[#252422] bg-[#F5F1E9]'
                    : 'border-[#C8B99F]/60'
                }`}
              >
                <span className="block text-sm font-semibold text-[#252422]">{t.checkout.cod}</span>
                <span className="block text-xs text-[#252422]/65 mt-1">{t.checkout.codDesc}</span>
              </button>

              <button
                type="button"
                disabled={!onlinePaymentEnabled}
                onClick={() => onlinePaymentEnabled && setPaymentMethod('online_card')}
                className={`w-full p-4 text-start border transition-colors ${
                  !onlinePaymentEnabled
                    ? 'border-[#C8B99F]/40 bg-[#F5F1E9]/40 opacity-60 cursor-not-allowed'
                    : paymentMethod === 'online_card'
                    ? 'border-[#252422] bg-[#F5F1E9]'
                    : 'border-[#C8B99F]/60'
                }`}
              >
                <span className="block text-sm font-semibold text-[#252422]">{t.checkout.onlineCard}</span>
                <span className="block text-xs text-[#252422]/65 mt-1">
                  {onlinePaymentEnabled ? 'Visa / Mastercard' : t.checkout.onlineNotConfigured}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#C8B99F]/60 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-[#252422] border-b border-[#C8B99F]/40 pb-3">
            {t.checkout.orderSummary}
          </h2>

          <div className="space-y-3 max-h-96 overflow-y-auto pe-2">
            {items.map((item) => {
              const covered = Math.round(item.boxesCount * item.boxCoverageSqm * 100) / 100;
              const lineTotal = Math.round(covered * item.effectivePricePerSqm * 100) / 100;
              return (
                <div key={`${item.productId}-${item.selectedSize}`} className="flex justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#252422]">
                      {lang === 'ar' ? item.nameAr : item.nameEn}
                    </p>
                    <p className="text-[#252422]/60">
                      {item.selectedSize} · {item.boxesCount} {t.product.boxes} ({formatNumber(covered, lang)}{' '}
                      {t.product.sqm})
                    </p>
                  </div>
                  <span className="font-semibold text-[#252422] shrink-0">
                    {formatCurrency(lineTotal, lang)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#C8B99F]/40 text-sm">
            <div className="flex justify-between text-[#252422]/75">
              <span>{t.cart.subtotal}</span>
              <span>{formatCurrency(subtotal, lang)}</span>
            </div>
            <div className="flex justify-between text-[#252422]/75">
              <span>{t.checkout.deliveryFee}</span>
              <span>{deliveryFee === 0 ? t.checkout.free : formatCurrency(deliveryFee, lang)}</span>
            </div>
            <div className="flex justify-between text-lg font-semibold text-[#252422] pt-3 border-t border-[#C8B99F]/40">
              <span>{t.checkout.total}</span>
              <span>{formatCurrency(total, lang)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] disabled:opacity-50 text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#B49A70]" />
            <span>{submitting ? t.checkout.placingOrder : t.checkout.placeOrder}</span>
          </button>
        </aside>
      </form>
    </div>
  );
}
