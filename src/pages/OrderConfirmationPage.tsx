import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import type { Order } from '../types';
import { formatCurrency, formatNumber } from '../utils/format';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const { lang, t } = useLanguage();
  const order = (location.state as { order?: Order } | null)?.order;

  const whatsappText = order
    ? encodeURIComponent(
        `MADKOUR | مدكور\nOrder: ${order.orderNumber}\nName: ${order.customerName}\nTotal: ${order.total} EGP\nCity: ${order.city}`
      )
    : encodeURIComponent(`MADKOUR Order Confirmation: ${orderNumber}`);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="bg-white border border-[#C8B99F] p-8 sm:p-10 text-center space-y-4">
        <div className="w-16 h-16 mx-auto bg-[#F5F1E9] border border-[#B49A70] flex items-center justify-center text-[#B49A70]">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <span className="text-xs uppercase tracking-[0.2em] text-[#B49A70] font-semibold block">
          {t.confirmation.badge}
        </span>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#252422]">{t.confirmation.title}</h1>
        <p className="text-sm text-[#252422]/70 max-w-lg mx-auto">{t.confirmation.subtitle}</p>

        <div className="inline-block bg-[#F5F1E9] border border-[#C8B99F] px-6 py-3 mt-2">
          <span className="text-xs text-[#252422]/60 block">{t.confirmation.orderNumber}</span>
          <strong className="text-xl tracking-wider text-[#252422]">{orderNumber}</strong>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <a
            href={`https://wa.me/201001234567?text=${whatsappText}`}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-[#B49A70]" />
            <span>{t.confirmation.whatsappBtn}</span>
          </a>
          <Link
            to={`/track-order?orderNumber=${orderNumber}`}
            className="px-6 py-3 border border-[#252422] text-[#252422] hover:bg-[#F5F1E9] text-xs uppercase tracking-wider font-semibold"
          >
            {t.confirmation.trackBtn}
          </Link>
        </div>
      </div>

      {order && (
        <div className="bg-white border border-[#C8B99F]/60 p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-semibold text-[#252422] border-b border-[#C8B99F]/40 pb-3">
            {t.confirmation.summaryTitle}
          </h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-[#252422]">
                    {lang === 'ar' ? item.productNameAr : item.productNameEn}
                  </p>
                  <p className="text-xs text-[#252422]/60">
                    {item.productCode} · {item.selectedSize} · {item.boxesCount} {t.product.boxes} (
                    {formatNumber(item.coveredSqm, lang)} {t.product.sqm})
                  </p>
                </div>
                <span className="font-semibold text-[#252422]">
                  {formatCurrency(item.lineTotal, lang)}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-[#C8B99F]/40 flex justify-between text-base font-semibold text-[#252422]">
            <span>{t.checkout.total}</span>
            <span>{formatCurrency(order.total, lang)}</span>
          </div>
        </div>
      )}

      <div className="text-center">
        <Link to="/" className="text-xs uppercase tracking-wider text-[#B49A70] hover:text-[#252422] font-semibold">
          {t.confirmation.backHome}
        </Link>
      </div>
    </div>
  );
}
