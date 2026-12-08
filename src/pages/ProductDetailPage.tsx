import { Heart, Minus, Plus, ShoppingBag, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { QuantityCalculator } from '../components/QuantityCalculator';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';
import type { Product } from '../types';
import { formatCurrency, formatNumber } from '../utils/format';

const RECENTLY_VIEWED_KEY = 'madkour_recently_viewed_v1';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const { addToCart } = useCart();
  const { isSaved, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [boxesCount, setBoxesCount] = useState(1);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError('');
    setActiveImage(0);
    setBoxesCount(1);

    api
      .getProduct(slug)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related);
        setSelectedSize(res.product.sizes[0] || '60x120');

        // Track recently viewed in localStorage
        try {
          const prevRaw = localStorage.getItem(RECENTLY_VIEWED_KEY);
          const prevList: Product[] = prevRaw ? JSON.parse(prevRaw) : [];
          setRecentProducts(prevList.filter((item) => item.id !== res.product.id).slice(0, 4));
          const nextList = [res.product, ...prevList.filter((item) => item.id !== res.product.id)].slice(0, 8);
          localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(nextList));
        } catch {
          // ignore storage errors
        }
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-[4/4.5] skeleton-shimmer" />
        <div className="space-y-4">
          <div className="h-4 w-32 skeleton-shimmer" />
          <div className="h-10 w-3/4 skeleton-shimmer" />
          <div className="h-24 w-full skeleton-shimmer" />
          <div className="h-64 w-full skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-[#252422]">{error || 'Product not found'}</h1>
        <Link to="/catalog" className="inline-block px-6 py-3 bg-[#252422] text-[#F5F1E9] text-xs uppercase tracking-wider">
          {t.cart.browseCatalog}
        </Link>
      </div>
    );
  }

  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const description = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
  const color = lang === 'ar' ? product.colorAr : product.colorEn;
  const categoryName = lang === 'ar' ? product.categoryNameAr : product.categoryNameEn;
  const finishLabel = product.finish === 'Glossy' ? t.catalog.glossy : t.catalog.matte;
  const saved = isSaved(product.id);
  const inStock = product.stockSqm > 0;

  const coveredSqm = Math.round(boxesCount * product.boxCoverageSqm * 100) / 100;
  const totalOrderPrice = Math.round(coveredSqm * product.effectivePricePerSqm * 100) / 100;

  const handleBuyNow = () => {
    if (!inStock) return;
    addToCart(product, selectedSize || product.sizes[0], boxesCount, false);
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/4.4] bg-white border border-[#C8B99F]/50 overflow-hidden">
            <img
              src={product.images[activeImage] || product.images[0] || '/images/cat-porcelain.jpg'}
              alt={name}
              className="w-full h-full object-cover"
            />
            {product.isDemo && (
              <span className="absolute top-4 start-4 bg-[#252422]/85 text-[#F5F1E9] text-[11px] uppercase tracking-wider px-3 py-1">
                {t.product.demoBadge}
              </span>
            )}
            {product.discountPercent > 0 && (
              <span className="absolute top-4 end-4 bg-[#B49A70] text-white text-xs font-semibold px-3 py-1">
                <span dir="ltr">-{product.discountPercent}%</span>
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-square overflow-hidden border-2 transition-colors ${
                    activeImage === idx ? 'border-[#252422]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Calculator */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-[#C8B99F]/40 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.2em] text-[#B49A70] font-semibold">
                {product.code} · {categoryName}
              </span>
              <span className={`text-xs font-medium ${inStock ? 'text-emerald-800' : 'text-red-700'}`}>
                {inStock
                  ? `${t.product.stockAvailable} (${formatNumber(product.stockSqm, lang)} ${t.product.sqm})`
                  : t.product.outOfStock}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-semibold text-[#252422]">{name}</h1>
            <p className="text-sm text-[#252422]/75 leading-relaxed pt-1">{description}</p>

            <div className="flex items-baseline gap-3 pt-3">
              <span className="text-3xl font-semibold text-[#252422]">
                {formatCurrency(product.effectivePricePerSqm, lang)}
              </span>
              <span className="text-sm text-[#252422]/60">/ {t.product.sqm}</span>
              {product.discountPercent > 0 && (
                <span className="text-base line-through text-[#252422]/40">
                  {formatCurrency(product.pricePerSqm, lang)}
                </span>
              )}
            </div>
          </div>

          {/* Size Selection */}
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#252422]/80">
              {t.product.availableSizes}
            </span>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 text-xs sm:text-sm border transition-colors ${
                    selectedSize === size
                      ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]'
                      : 'bg-white text-[#252422] border-[#C8B99F] hover:border-[#252422]'
                  }`}
                >
                  {size} cm
                </button>
              ))}
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="bg-white border border-[#C8B99F]/50 p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-[#252422]/55 block">{t.product.color}</span>
              <strong className="text-[#252422] mt-0.5 block">{color}</strong>
            </div>
            <div>
              <span className="text-[#252422]/55 block">{t.product.finish}</span>
              <strong className="text-[#252422] mt-0.5 block">{finishLabel}</strong>
            </div>
            <div>
              <span className="text-[#252422]/55 block">{t.product.boxCoverage}</span>
              <strong className="text-[#252422] mt-0.5 block">
                {formatNumber(product.boxCoverageSqm, lang)} {t.product.sqm}
              </strong>
            </div>
            <div>
              <span className="text-[#252422]/55 block">{t.product.piecesPerBox}</span>
              <strong className="text-[#252422] mt-0.5 block">
                {product.piecesPerBox} {t.product.pieces}
              </strong>
            </div>
            {product.collectionTag && (
              <div>
                <span className="text-[#252422]/55 block">{t.product.collection}</span>
                <strong className="text-[#252422] mt-0.5 block">{product.collectionTag}</strong>
              </div>
            )}
          </div>

          {/* Ceramic Quantity Calculator */}
          <QuantityCalculator
            boxCoverageSqm={product.boxCoverageSqm}
            piecesPerBox={product.piecesPerBox}
            pricePerSqm={product.effectivePricePerSqm}
            onApplyBoxes={(boxes) => setBoxesCount(boxes)}
          />

          {/* Quantity & Purchase Controls */}
          <div className="bg-white border border-[#C8B99F]/50 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="block text-xs text-[#252422]/60 mb-1">
                  {t.cart.quantityBoxes}
                </span>
                <div className="inline-flex items-center border border-[#C8B99F]">
                  <button
                    type="button"
                    onClick={() => setBoxesCount((b) => Math.max(1, b - 1))}
                    className="p-2.5 hover:bg-[#F5F1E9]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={boxesCount}
                    onChange={(e) => setBoxesCount(Math.max(1, Number(e.target.value) || 1))}
                    className="w-16 text-center text-sm font-semibold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setBoxesCount((b) => b + 1)}
                    className="p-2.5 hover:bg-[#F5F1E9]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-end">
                <span className="text-xs text-[#252422]/60 block">
                  {formatNumber(coveredSqm, lang)} {t.product.sqm} ({boxesCount * product.piecesPerBox}{' '}
                  {t.product.pieces})
                </span>
                <span className="text-2xl font-semibold text-[#252422]">
                  {formatCurrency(totalOrderPrice, lang)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => addToCart(product, selectedSize || product.sizes[0], boxesCount, true)}
                className="sm:col-span-5 py-3.5 px-4 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] disabled:opacity-40 text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t.product.addToCart}</span>
              </button>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleBuyNow}
                className="sm:col-span-5 py-3.5 px-4 bg-[#B49A70] text-[#252422] hover:bg-[#c8ae84] disabled:opacity-40 text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Zap className="w-4 h-4" />
                <span>{t.product.buyNow}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={saved ? t.product.removeFromWishlist : t.product.addToWishlist}
                className={`sm:col-span-2 py-3.5 border flex items-center justify-center transition-colors ${
                  saved
                    ? 'border-[#B49A70] bg-[#B49A70]/15 text-[#B49A70]'
                    : 'border-[#C8B99F] text-[#252422] hover:border-[#252422]'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#C8B99F]/40">
          <h2 className="text-2xl font-semibold text-[#252422]">{t.product.relatedProducts}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#C8B99F]/40">
          <h2 className="text-2xl font-semibold text-[#252422]">{t.product.recentlyViewed}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
