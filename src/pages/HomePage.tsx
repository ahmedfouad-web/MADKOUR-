import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { CatalogSkeletonGrid } from '../components/Skeletons';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';
import type { Category, Product } from '../types';

type ShowcaseTab = 'bestSellers' | 'newArrivals' | 'exclusive' | 'offers';

export function HomePage() {
  const { lang, dir, t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('bestSellers');

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    Promise.all([api.getCategories(), api.getProducts()])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.categories);
        setProducts(prodRes.products);
      })
      .finally(() => setLoading(false));
  }, []);

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 6);

  const tabProducts = products.filter((p) => {
    if (activeTab === 'bestSellers') return p.isBestSeller;
    if (activeTab === 'newArrivals') return p.isNewArrival;
    if (activeTab === 'exclusive') return p.isExclusive;
    return p.discountPercent > 0;
  });

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Full-Screen Cinematic Hero */}
      <section className="relative min-h-[86vh] flex items-end sm:items-center overflow-hidden bg-[#252422]">
        <img
          src="/images/hero-interior.jpg"
          alt="MADKOUR Luxury Porcelain Interior"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#252422] via-[#252422]/45 to-[#252422]/25" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-2xl space-y-6 animate-fade-in-up">
            <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs uppercase tracking-[0.25em] text-[#B49A70] border border-[#B49A70]/50 bg-[#252422]/60 backdrop-blur-sm px-4 py-1.5">
              {t.hero.eyebrow}
            </span>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#F5F1E9] leading-[1.15]">
                {lang === 'ar' ? t.hero.headlineAr : t.hero.headlineEn}
              </h1>
              <p className="font-editorial text-lg sm:text-2xl text-[#C8B99F] tracking-wide">
                {lang === 'ar' ? t.hero.headlineEn : t.hero.headlineAr}
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#F5F1E9]/85 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/catalog?exclusive=true"
                className="px-7 py-3.5 bg-[#B49A70] text-[#252422] hover:bg-[#c8ae84] text-xs sm:text-sm font-semibold uppercase tracking-wider transition-colors inline-flex items-center gap-2"
              >
                <span>{t.hero.shopCollections}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/catalog"
                className="px-7 py-3.5 border border-[#F5F1E9]/70 text-[#F5F1E9] hover:bg-[#F5F1E9] hover:text-[#252422] text-xs sm:text-sm font-medium uppercase tracking-wider transition-colors"
              >
                {t.hero.exploreProducts}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Demo Inventory Notice */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="bg-white border border-[#C8B99F] px-5 py-3.5 flex items-center gap-3 shadow-sm">
          <Sparkles className="w-4 h-4 text-[#B49A70] shrink-0" />
          <p className="text-xs sm:text-sm text-[#252422]/80">{t.home.demoNotice}</p>
        </div>
      </div>

      {/* 2. Featured Categories (7 Architectural Categories) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C8B99F]/40 pb-6">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#B49A70] font-semibold">
              {t.home.categoriesEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-semibold text-[#252422] mt-1">
              {t.home.categoriesTitle}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#252422]/70 max-w-md">{t.home.categoriesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, index) => (
            <Link
              key={cat.id}
              to={`/catalog?category=${cat.id}`}
              className={`group relative overflow-hidden bg-[#252422] border border-[#C8B99F]/40 ${
                index === 0 ? 'sm:col-span-2 lg:col-span-2 aspect-[16/10]' : 'aspect-[4/4.5]'
              }`}
            >
              <img
                src={cat.imageUrl}
                alt={lang === 'ar' ? cat.nameAr : cat.nameEn}
                loading="lazy"
                className="w-full h-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#252422]/90 via-[#252422]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#B49A70]">
                    {lang === 'ar' ? cat.nameEn : cat.nameAr}
                  </span>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#F5F1E9] mt-0.5">
                    {lang === 'ar' ? cat.nameAr : cat.nameEn}
                  </h3>
                </div>
                <span className="w-9 h-9 border border-[#F5F1E9]/40 text-[#F5F1E9] group-hover:bg-[#B49A70] group-hover:border-[#B49A70] group-hover:text-[#252422] flex items-center justify-center transition-colors shrink-0">
                  <ArrowIcon className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#B49A70] font-semibold">
              {t.home.featuredEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-semibold text-[#252422] mt-1">
              {t.home.featuredTitle}
            </h2>
          </div>
          <Link
            to="/catalog"
            className="text-xs sm:text-sm font-medium text-[#252422] hover:text-[#B49A70] inline-flex items-center gap-1.5 border-b border-[#252422] pb-0.5"
          >
            <span>{t.home.viewAll}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <CatalogSkeletonGrid count={6} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Curated Collections Switcher: Best Sellers / New Arrivals / Exclusive / Special Offers */}
      <section className="bg-white border-y border-[#C8B99F]/40 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'bestSellers', label: t.home.bestSellers },
                  { id: 'newArrivals', label: t.home.newArrivals },
                  { id: 'exclusive', label: t.home.exclusiveCollections },
                  { id: 'offers', label: t.home.specialOffers },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2.5 text-xs sm:text-sm font-medium transition-colors border ${
                    activeTab === tab.id
                      ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]'
                      : 'bg-[#F5F1E9] text-[#252422]/80 border-[#C8B99F]/60 hover:border-[#252422]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Link
              to={`/catalog?${
                activeTab === 'bestSellers'
                  ? 'bestSeller=true'
                  : activeTab === 'newArrivals'
                  ? 'newArrival=true'
                  : activeTab === 'exclusive'
                  ? 'exclusive=true'
                  : 'onOffer=true'
              }`}
              className="text-xs uppercase tracking-wider text-[#B49A70] hover:text-[#252422] font-semibold inline-flex items-center gap-1"
            >
              <span>{t.home.viewAll}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <CatalogSkeletonGrid count={3} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {tabProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Architectural Brand Story Editorial Feature */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 bg-[#252422] text-[#F5F1E9] overflow-hidden border border-[#B49A70]/30">
          <div className="aspect-[16/11] lg:aspect-auto overflow-hidden">
            <img
              src="/images/about-showroom.jpg"
              alt="MADKOUR Architectural Showroom"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6">
            <span className="text-xs uppercase tracking-[0.24em] text-[#B49A70]">
              MADKOUR | مدكور
            </span>
            <h2 className="text-2xl sm:text-4xl font-semibold leading-tight">
              {t.home.brandStoryBannerTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#F5F1E9]/75 leading-relaxed">
              {t.home.brandStoryBannerDesc}
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#B49A70] text-[#B49A70] hover:bg-[#B49A70] hover:text-[#252422] text-xs uppercase tracking-wider font-semibold transition-colors"
              >
                <span>{t.home.discoverStory}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
