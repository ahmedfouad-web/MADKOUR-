import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { CatalogSkeletonGrid } from '../components/Skeletons';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';
import type { Category, Product } from '../types';

export function CatalogPage() {
  const { lang, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedSize, setSelectedSize] = useState(searchParams.get('size') || '');
  const [selectedColor, setSelectedColor] = useState(searchParams.get('color') || '');
  const [selectedFinish, setSelectedFinish] = useState(searchParams.get('finish') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');

  const onlyBestSeller = searchParams.get('bestSeller') === 'true';
  const onlyNewArrival = searchParams.get('newArrival') === 'true';
  const onlyExclusive = searchParams.get('exclusive') === 'true';
  const onlyOffers = searchParams.get('onOffer') === 'true';

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getCategories(), api.getProducts()])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.categories);
        setAllProducts(prodRes.products);
      })
      .finally(() => setLoading(false));
  }, []);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    allProducts.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return Array.from(set).sort();
  }, [allProducts]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    allProducts.forEach((p) => {
      map.set(p.colorEn, lang === 'ar' ? p.colorAr : p.colorEn);
    });
    return Array.from(map.entries());
  }, [allProducts, lang]);

  const filteredProducts = useMemo(() => {
    let list = [...allProducts];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.nameEn.toLowerCase().includes(q) ||
          p.nameAr.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.colorEn.toLowerCase().includes(q) ||
          p.colorAr.toLowerCase().includes(q) ||
          p.collectionTag.toLowerCase().includes(q)
      );
    }

    if (selectedCategory) list = list.filter((p) => p.categoryId === selectedCategory);
    if (selectedSize) list = list.filter((p) => p.sizes.includes(selectedSize));
    if (selectedColor) list = list.filter((p) => p.colorEn === selectedColor);
    if (selectedFinish) list = list.filter((p) => p.finish === selectedFinish);
    if (minPrice) list = list.filter((p) => p.effectivePricePerSqm >= Number(minPrice));
    if (maxPrice) list = list.filter((p) => p.effectivePricePerSqm <= Number(maxPrice));

    if (onlyBestSeller) list = list.filter((p) => p.isBestSeller);
    if (onlyNewArrival) list = list.filter((p) => p.isNewArrival);
    if (onlyExclusive) list = list.filter((p) => p.isExclusive);
    if (onlyOffers) list = list.filter((p) => p.discountPercent > 0);

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.effectivePricePerSqm - b.effectivePricePerSqm);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.effectivePricePerSqm - a.effectivePricePerSqm);
    } else {
      list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }

    return list;
  }, [
    allProducts,
    searchQuery,
    selectedCategory,
    selectedSize,
    selectedColor,
    selectedFinish,
    minPrice,
    maxPrice,
    sortBy,
    onlyBestSeller,
    onlyNewArrival,
    onlyExclusive,
    onlyOffers,
  ]);

  const resetAll = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedSize('');
    setSelectedColor('');
    setSelectedFinish('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="border-b border-[#C8B99F]/50 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.22em] text-[#B49A70] font-semibold">
            MADKOUR | مدكور
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#252422] mt-1">
            {t.catalog.title}
          </h1>
          <p className="text-sm text-[#252422]/70 mt-2">{t.catalog.subtitle}</p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-[#252422]/50 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            className="w-full bg-white border border-[#C8B99F] ps-10 pe-4 py-2.5 text-sm text-[#252422] focus:outline-none focus:border-[#252422]"
          />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#C8B99F] text-xs font-medium"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#B49A70]" />
            <span>{t.catalog.filters}</span>
          </button>
          <span className="text-xs sm:text-sm text-[#252422]/75">
            <strong>{filteredProducts.length}</strong> {t.catalog.resultsCount}
          </span>
          {(onlyBestSeller || onlyNewArrival || onlyExclusive || onlyOffers) && (
            <button
              type="button"
              onClick={resetAll}
              className="px-2.5 py-1 bg-[#252422] text-[#F5F1E9] text-[11px] inline-flex items-center gap-1.5"
            >
              <span>
                {onlyBestSeller
                  ? t.home.bestSellers
                  : onlyNewArrival
                  ? t.home.newArrivals
                  : onlyExclusive
                  ? t.home.exclusiveCollections
                  : t.home.specialOffers}
              </span>
              <span>×</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
            className="bg-white border border-[#C8B99F] px-3 py-2 text-xs sm:text-sm text-[#252422] focus:outline-none focus:border-[#252422]"
          >
            <option value="newest">{t.catalog.sortNewest}</option>
            <option value="price_asc">{t.catalog.sortPriceAsc}</option>
            <option value="price_desc">{t.catalog.sortPriceDesc}</option>
          </select>

          <div className="inline-flex border border-[#C8B99F] bg-white">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label={t.catalog.gridView}
              className={`p-2 ${viewMode === 'grid' ? 'bg-[#252422] text-[#F5F1E9]' : 'text-[#252422]/70'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label={t.catalog.listView}
              className={`p-2 ${viewMode === 'list' ? 'bg-[#252422] text-[#F5F1E9]' : 'text-[#252422]/70'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar Filters + Products */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <aside
          className={`${
            showMobileFilters ? 'block' : 'hidden'
          } lg:block bg-white border border-[#C8B99F]/50 p-5 space-y-6`}
        >
          <div className="flex items-center justify-between border-b border-[#C8B99F]/30 pb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#252422]">
              {t.catalog.filters}
            </h2>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs text-[#B49A70] hover:text-[#252422]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.catalog.resetFilters}</span>
            </button>
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252422]/75">
              {t.product.category}
            </label>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className={`w-full text-start px-3 py-2 text-xs border transition-colors ${
                  selectedCategory === ''
                    ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]'
                    : 'bg-[#F5F1E9]/60 text-[#252422] border-transparent hover:border-[#C8B99F]'
                }`}
              >
                {t.catalog.allCategories}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-start px-3 py-2 text-xs border transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]'
                      : 'bg-[#F5F1E9]/60 text-[#252422] border-transparent hover:border-[#C8B99F]'
                  }`}
                >
                  {lang === 'ar' ? cat.nameAr : cat.nameEn}
                </button>
              ))}
            </div>
          </div>

          {/* Finish Filter */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252422]/75">
              {t.product.finish}
            </label>
            <select
              value={selectedFinish}
              onChange={(e) => setSelectedFinish(e.target.value)}
              className="w-full bg-[#F5F1E9]/50 border border-[#C8B99F] px-3 py-2 text-xs text-[#252422]"
            >
              <option value="">{t.catalog.allFinishes}</option>
              <option value="Glossy">{t.catalog.glossy}</option>
              <option value="Matte">{t.catalog.matte}</option>
            </select>
          </div>

          {/* Size Filter */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252422]/75">
              {t.product.availableSizes}
            </label>
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="w-full bg-[#F5F1E9]/50 border border-[#C8B99F] px-3 py-2 text-xs text-[#252422]"
            >
              <option value="">{t.catalog.allSizes}</option>
              {availableSizes.map((s) => (
                <option key={s} value={s}>
                  {s} cm
                </option>
              ))}
            </select>
          </div>

          {/* Color Filter */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252422]/75">
              {t.product.color}
            </label>
            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="w-full bg-[#F5F1E9]/50 border border-[#C8B99F] px-3 py-2 text-xs text-[#252422]"
            >
              <option value="">{t.catalog.allColors}</option>
              {availableColors.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Price Filter */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252422]/75">
              {t.catalog.priceRange}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder={t.catalog.minPrice}
                className="bg-[#F5F1E9]/50 border border-[#C8B99F] px-2.5 py-2 text-xs text-[#252422]"
              />
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder={t.catalog.maxPrice}
                className="bg-[#F5F1E9]/50 border border-[#C8B99F] px-2.5 py-2 text-xs text-[#252422]"
              />
            </div>
          </div>
        </aside>

        {/* Product Results */}
        <div className="lg:col-span-3">
          {loading ? (
            <CatalogSkeletonGrid count={6} />
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#C8B99F]/50 p-12 text-center space-y-4">
              <p className="text-base text-[#252422]/75">{t.catalog.noResults}</p>
              <button
                type="button"
                onClick={resetAll}
                className="px-6 py-2.5 bg-[#252422] text-[#F5F1E9] text-xs uppercase tracking-wider"
              >
                {t.catalog.resetFilters}
              </button>
            </div>
          ) : viewMode === 'list' ? (
            <div className="space-y-4">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} viewMode="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} viewMode="grid" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
