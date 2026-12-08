import { Heart, ShoppingBag, Check } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../i18n/LanguageContext';
import type { Product } from '../types';
import { formatCurrency, formatNumber } from '../utils/format';

interface ProductCardProps {
  product: Product;
  viewMode?: 'grid' | 'list';
}

export function ProductCard({ product, viewMode = 'grid' }: ProductCardProps) {
  const { lang, t } = useLanguage();
  const { addToCart } = useCart();
  const { isSaved, toggleWishlist } = useWishlist();
  const [justAdded, setJustAdded] = useState(false);

  const saved = isSaved(product.id);
  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const color = lang === 'ar' ? product.colorAr : product.colorEn;
  const finishLabel = product.finish === 'Glossy' ? t.catalog.glossy : t.catalog.matte;
  const inStock = product.stockSqm > 0;

  const handleAdd = () => {
    if (!inStock) return;
    addToCart(product, product.sizes[0] || '60x120', 1, true);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  if (viewMode === 'list') {
    return (
      <article className="bg-white border border-[#C8B99F]/40 hover:border-[#B49A70] transition-all duration-300 flex flex-col sm:flex-row overflow-hidden group">
        <Link
          to={`/products/${product.slug}`}
          className="relative sm:w-64 aspect-[4/3] sm:aspect-auto shrink-0 overflow-hidden bg-[#eae4d8]"
        >
          <img
            src={product.images[0] || '/images/cat-porcelain.jpg'}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {product.isDemo && (
            <span className="absolute top-3 start-3 bg-[#252422]/85 text-[#F5F1E9] text-[10px] tracking-wider uppercase px-2.5 py-1">
              {t.product.demoBadge}
            </span>
          )}
          {product.discountPercent > 0 && (
            <span className="absolute bottom-3 start-3 bg-[#B49A70] text-white text-[11px] font-medium px-2.5 py-0.5">
              <span dir="ltr">-{product.discountPercent}%</span>
            </span>
          )}
        </Link>

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[11px] tracking-[0.18em] uppercase text-[#B49A70] font-medium">
                {product.code}
              </span>
              <Link to={`/products/${product.slug}`}>
                <h3 className="text-lg font-semibold text-[#252422] hover:text-[#B49A70] transition-colors mt-1">
                  {name}
                </h3>
              </Link>
              <p className="text-xs text-[#252422]/65 mt-1 line-clamp-2">
                {lang === 'ar' ? product.descriptionAr : product.descriptionEn}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={saved ? t.product.removeFromWishlist : t.product.addToWishlist}
              className={`p-2 border transition-colors ${
                saved
                  ? 'border-[#B49A70] bg-[#B49A70]/10 text-[#B49A70]'
                  : 'border-[#C8B99F]/50 text-[#252422]/60 hover:text-[#252422]'
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#252422]/75">
            <span>
              <strong>{t.product.color}:</strong> {color}
            </span>
            <span>
              <strong>{t.product.finish}:</strong> {finishLabel}
            </span>
            <span>
              <strong>{t.product.availableSizes}:</strong> {product.sizes.join(' / ')}
            </span>
            <span className={inStock ? 'text-emerald-800' : 'text-red-700'}>
              {inStock
                ? `${t.product.stockAvailable} (${formatNumber(product.stockSqm, lang)} ${t.product.sqm})`
                : t.product.outOfStock}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#C8B99F]/30">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-semibold text-[#252422]">
                {formatCurrency(product.effectivePricePerSqm, lang)}
              </span>
              <span className="text-xs text-[#252422]/60">/ {t.product.sqm}</span>
              {product.discountPercent > 0 && (
                <span className="text-xs line-through text-[#252422]/40">
                  {formatCurrency(product.pricePerSqm, lang)}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleAdd}
              className="px-5 py-2.5 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] disabled:opacity-40 text-xs uppercase tracking-wider font-medium transition-colors inline-flex items-center gap-2"
            >
              {justAdded ? <Check className="w-4 h-4 text-[#B49A70]" /> : <ShoppingBag className="w-4 h-4" />}
              {justAdded ? t.product.addedToCart : t.product.addToCart}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white border border-[#C8B99F]/40 hover:border-[#B49A70] transition-all duration-300 flex flex-col overflow-hidden group">
      <div className="relative aspect-[4/4.3] overflow-hidden bg-[#eae4d8]">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0] || '/images/cat-porcelain.jpg'}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5 items-start pointer-events-none">
          {product.isDemo && (
            <span className="bg-[#252422]/85 backdrop-blur-sm text-[#F5F1E9] text-[10px] tracking-wider uppercase px-2.5 py-1">
              {t.product.demoBadge}
            </span>
          )}
          {product.discountPercent > 0 && (
            <span className="bg-[#B49A70] text-white text-[11px] font-medium px-2.5 py-0.5 inline-flex items-center gap-1">
              <span dir="ltr">-{product.discountPercent}%</span>
              <span>{t.product.discountBadge}</span>
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? t.product.removeFromWishlist : t.product.addToWishlist}
          className={`absolute top-3 end-3 w-9 h-9 flex items-center justify-center backdrop-blur-md transition-colors ${
            saved
              ? 'bg-[#252422] text-[#B49A70]'
              : 'bg-white/85 text-[#252422] hover:bg-[#252422] hover:text-[#F5F1E9]'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] tracking-wider uppercase text-[#252422]/55">
            <span className="text-[#B49A70] font-semibold">{product.code}</span>
            <span className={inStock ? 'text-emerald-800 font-medium' : 'text-red-700 font-medium'}>
              {inStock ? t.product.stockAvailable : t.product.outOfStock}
            </span>
          </div>

          <Link to={`/products/${product.slug}`} className="block">
            <h3 className="text-base font-semibold text-[#252422] group-hover:text-[#B49A70] transition-colors line-clamp-1">
              {name}
            </h3>
          </Link>

          {/* Key Specifications */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-[#252422]/70 pt-1">
            <span className="truncate">
              {color}
            </span>
            <span className="truncate text-end">
              {finishLabel}
            </span>
          </div>

          {/* Available Sizes Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {product.sizes.map((size) => (
              <span
                key={size}
                className="text-[10px] px-2 py-0.5 bg-[#F5F1E9] border border-[#C8B99F]/50 text-[#252422]/80"
              >
                {size}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#C8B99F]/30 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-semibold text-[#252422]">
                {formatCurrency(product.effectivePricePerSqm, lang)}
              </span>
              <span className="text-[11px] text-[#252422]/60">/ {t.product.sqm}</span>
            </div>
            {product.discountPercent > 0 && (
              <span className="text-xs line-through text-[#252422]/40">
                {formatCurrency(product.pricePerSqm, lang)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleAdd}
            className="w-full py-2.5 px-4 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] disabled:opacity-40 text-xs font-medium tracking-wider uppercase transition-colors flex items-center justify-center gap-2"
          >
            {justAdded ? <Check className="w-4 h-4 text-[#B49A70]" /> : <ShoppingBag className="w-4 h-4" />}
            {justAdded ? t.product.addedToCart : t.product.addToCart}
          </button>
        </div>
      </div>
    </article>
  );
}
