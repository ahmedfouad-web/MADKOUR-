import { PackageCheck, Search } from 'lucide-react';
import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';
import type { Order } from '../types';
import { formatCurrency, formatDate, formatNumber } from '../utils/format';

const STEPS: Array<'pending' | 'confirmed' | 'preparing' | 'shipped' | 'delivered'> = [
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
];

export function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const { lang, t } = useLanguage();

  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    try {
      const res = await api.trackOrder(orderNumber.trim(), phone.trim());
      setOrder(res.order);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = order ? STEPS.indexOf(order.status as (typeof STEPS)[number]) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.22em] text-[#B49A70] font-semibold">
          MADKOUR | مدكور
        </span>
        <h1 className="text-3xl font-semibold text-[#252422]">{t.tracking.title}</h1>
        <p className="text-sm text-[#252422]/70 max-w-lg mx-auto">{t.tracking.subtitle}</p>
      </div>

      <form onSubmit={handleTrack} className="bg-white border border-[#C8B99F]/60 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-[#252422]/80 mb-1.5">
            {t.tracking.orderNumberLabel}
          </label>
          <input
            required
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="MDK-20261205-XXXX"
            className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#252422]/80 mb-1.5">
            {t.tracking.phoneLabel}
          </label>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+2010..."
            className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="py-2.5 px-5 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4 text-[#B49A70]" />
          <span>{loading ? t.tracking.searching : t.tracking.trackButton}</span>
        </button>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 text-sm text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white border border-[#C8B99F]/60 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C8B99F]/40 pb-4">
            <div>
              <span className="text-xs text-[#252422]/60 block">{t.confirmation.orderNumber}</span>
              <strong className="text-lg text-[#252422]">{order.orderNumber}</strong>
            </div>
            <div className="text-end">
              <span className="text-xs text-[#252422]/60 block">{formatDate(order.createdAt, lang)}</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B49A70]">
                <PackageCheck className="w-4 h-4" />
                {t.tracking.statusSteps[order.status]}
              </span>
            </div>
          </div>

          {order.status !== 'cancelled' && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {STEPS.map((step, i) => {
                const done = i <= activeIdx;
                return (
                  <div
                    key={step}
                    className={`p-3 border text-center text-xs ${
                      done
                        ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]'
                        : 'bg-[#F5F1E9]/50 text-[#252422]/55 border-[#C8B99F]/40'
                    }`}
                  >
                    {t.tracking.statusSteps[step]}
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm border-b border-[#C8B99F]/25 pb-2">
                <span>
                  {lang === 'ar' ? item.productNameAr : item.productNameEn} ({item.boxesCount}{' '}
                  {t.product.boxes} · {formatNumber(item.coveredSqm, lang)} {t.product.sqm})
                </span>
                <span className="font-semibold">{formatCurrency(item.lineTotal, lang)}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between text-base font-semibold text-[#252422]">
            <span>{t.checkout.total}</span>
            <span>{formatCurrency(order.total, lang)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
