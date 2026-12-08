import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatCurrency, formatNumber } from '../utils/format';

export function CartDrawer() {
  const { lang, dir, t } = useLanguage();
  const { items, drawerOpen, setDrawerOpen, updateBoxes, removeItem, subtotal, totalSqm } = useCart();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#252422]/55 backdrop-blur-xs transition-opacity"
        onClick={() => setDrawerOpen(false)}
      />

      {/* Drawer Panel */}
      <aside
        aria-label={t.cart.title}
        className={`relative z-10 w-full max-w-md bg-[#F5F1E9] h-full shadow-2xl flex flex-col border-s border-[#C8B99F] ${
          dir === 'rtl' ? 'me-auto' : 'ms-auto'
        }`}
      >
        <div className="px-6 py-5 bg-white border-b border-[#C8B99F]/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#B49A70]" />
            <h2 className="text-lg font-semibold text-[#252422]">{t.cart.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close"
            className="p-1.5 text-[#252422]/70 hover:text-[#252422]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-14 h-14 mx-auto bg-white border border-[#C8B99F]/60 flex items-center justify-center text-[#B49A70]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-base font-medium text-[#252422]">{t.cart.emptyTitle}</p>
              <p className="text-xs text-[#252422]/65 max-w-xs mx-auto">{t.cart.emptyDesc}</p>
              <Link
                to="/catalog"
                onClick={() => setDrawerOpen(false)}
                className="inline-block px-6 py-2.5 bg-[#252422] text-[#F5F1E9] text-xs uppercase tracking-wider"
              >
                {t.cart.browseCatalog}
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const name = lang === 'ar' ? item.nameAr : item.nameEn;
              const covered = Math.round(item.boxesCount * item.boxCoverageSqm * 100) / 100;
              const lineTotal = Math.round(covered * item.effectivePricePerSqm * 100) / 100;

              return (
                <div
                  key={`${item.productId}-${item.selectedSize}`}
                  className="bg-white border border-[#C8B99F]/40 p-4 flex gap-4"
                >
                  <img
                    src={item.imageUrl}
                    alt={name}
                    className="w-20 h-24 object-cover bg-[#eae4d8] shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${item.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="text-sm font-semibold text-[#252422] hover:text-[#B49A70] truncate"
                        >
                          {name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.selectedSize)}
                          className="text-[#252422]/45 hover:text-red-700"
                          aria-label={t.cart.remove}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#252422]/60 mt-0.5">
                        {item.code} · {t.cart.itemSize}: {item.selectedSize}
                      </p>
                      <p className="text-[11px] text-[#B49A70] font-medium mt-0.5">
                        {formatNumber(covered, lang)} {t.product.sqm} ({item.boxesCount} {t.product.boxes})
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <div className="inline-flex items-center border border-[#C8B99F]">
                        <button
                          type="button"
                          onClick={() => updateBoxes(item.productId, item.selectedSize, item.boxesCount - 1)}
                          className="p-1.5 text-[#252422] hover:bg-[#F5F1E9]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-medium">{item.boxesCount}</span>
                        <button
                          type="button"
                          onClick={() => updateBoxes(item.productId, item.selectedSize, item.boxesCount + 1)}
                          className="p-1.5 text-[#252422] hover:bg-[#F5F1E9]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#252422]">
                        {formatCurrency(lineTotal, lang)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-[#C8B99F]/60 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#252422]/70">
              <span>{t.cart.itemCoverage}</span>
              <span>
                {formatNumber(totalSqm, lang)} {t.product.sqm}
              </span>
            </div>
            <div className="flex items-center justify-between text-base font-semibold text-[#252422]">
              <span>{t.cart.subtotal}</span>
              <span>{formatCurrency(subtotal, lang)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="py-3 px-4 border border-[#252422] text-[#252422] text-center text-xs uppercase tracking-wider font-medium hover:bg-[#F5F1E9] transition-colors"
              >
                {t.nav.cart}
              </Link>
              <Link
                to="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="py-3 px-4 bg-[#252422] text-[#F5F1E9] text-center text-xs uppercase tracking-wider font-medium hover:bg-[#3a3835] transition-colors"
              >
                {t.cart.proceedCheckout}
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
