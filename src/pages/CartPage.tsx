import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatCurrency, formatNumber } from '../utils/format';

export function CartPage() {
  const { lang, t } = useLanguage();
  const { items, updateBoxes, removeItem, subtotal, totalSqm } = useCart();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#C8B99F]/50 pb-5">
        <h1 className="text-3xl font-semibold text-[#252422]">{t.cart.title}</h1>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#C8B99F]/40 p-14 text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-[#F5F1E9] border border-[#C8B99F] flex items-center justify-center text-[#B49A70]">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-semibold text-[#252422]">{t.cart.emptyTitle}</h2>
          <p className="text-sm text-[#252422]/65 max-w-md mx-auto">{t.cart.emptyDesc}</p>
          <Link
            to="/catalog"
            className="inline-block px-7 py-3 bg-[#252422] text-[#F5F1E9] text-xs uppercase tracking-wider font-semibold"
          >
            {t.cart.browseCatalog}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const name = lang === 'ar' ? item.nameAr : item.nameEn;
              const covered = Math.round(item.boxesCount * item.boxCoverageSqm * 100) / 100;
              const lineTotal = Math.round(covered * item.effectivePricePerSqm * 100) / 100;

              return (
                <div
                  key={`${item.productId}-${item.selectedSize}`}
                  className="bg-white border border-[#C8B99F]/40 p-5 flex flex-col sm:flex-row gap-5"
                >
                  <img
                    src={item.imageUrl}
                    alt={name}
                    className="w-full sm:w-28 h-36 sm:h-28 object-cover bg-[#eae4d8] shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-[#B49A70] font-semibold">
                          {item.code}
                        </span>
                        <Link
                          to={`/products/${item.slug}`}
                          className="block text-base font-semibold text-[#252422] hover:text-[#B49A70]"
                        >
                          {name}
                        </Link>
                        <p className="text-xs text-[#252422]/65 mt-1">
                          {t.cart.itemSize}: {item.selectedSize} ·{' '}
                          {lang === 'ar' ? item.colorAr : item.colorEn} · {item.finish}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.selectedSize)}
                        className="text-[#252422]/45 hover:text-red-700 p-1"
                        aria-label={t.cart.remove}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#C8B99F]/30">
                      <div className="flex items-center gap-4">
                        <div className="inline-flex items-center border border-[#C8B99F]">
                          <button
                            type="button"
                            onClick={() => updateBoxes(item.productId, item.selectedSize, item.boxesCount - 1)}
                            className="p-2 hover:bg-[#F5F1E9]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-4 text-xs font-semibold">{item.boxesCount}</span>
                          <button
                            type="button"
                            onClick={() => updateBoxes(item.productId, item.selectedSize, item.boxesCount + 1)}
                            className="p-2 hover:bg-[#F5F1E9]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-xs text-[#252422]/70">
                          {formatNumber(covered, lang)} {t.product.sqm} (
                          {item.boxesCount * item.piecesPerBox} {t.product.pieces})
                        </span>
                      </div>

                      <div className="text-end">
                        <span className="text-base font-semibold text-[#252422]">
                          {formatCurrency(lineTotal, lang)}
                        </span>
                        <span className="block text-[11px] text-[#252422]/55">
                          {formatCurrency(item.effectivePricePerSqm, lang)} / {t.product.sqm}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-white border border-[#C8B99F]/60 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-[#252422] border-b border-[#C8B99F]/40 pb-3">
              {t.cart.summaryTitle}
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[#252422]/75">
                <span>{t.cart.itemCoverage}</span>
                <span>
                  {formatNumber(totalSqm, lang)} {t.product.sqm}
                </span>
              </div>
              <div className="flex justify-between text-[#252422]/75">
                <span>{t.cart.deliveryEstimate}</span>
                <span className="text-xs">{t.cart.calculatedAtCheckout}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#252422] pt-3 border-t border-[#C8B99F]/40">
                <span>{t.cart.subtotal}</span>
                <span>{formatCurrency(subtotal, lang)}</span>
              </div>
            </div>
            <p className="text-xs text-[#B49A70] bg-[#F5F1E9] p-3">{t.cart.freeShippingThreshold}</p>
            <Link
              to="/checkout"
              className="block w-full py-3.5 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] text-center text-xs uppercase tracking-wider font-semibold transition-colors"
            >
              {t.cart.proceedCheckout}
            </Link>
            <Link
              to="/catalog"
              className="block w-full py-3 border border-[#C8B99F] text-[#252422] text-center text-xs uppercase tracking-wider font-medium hover:bg-[#F5F1E9] transition-colors"
            >
              {t.cart.continueShopping}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
