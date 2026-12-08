import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';
import type { Product } from '../types';

export function WishlistPage() {
  const { t } = useLanguage();
  const { wishlistIds } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getProducts()
      .then((res) => setProducts(res.products.filter((p) => wishlistIds.includes(p.id))))
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#C8B99F]/50 pb-5">
        <h1 className="text-3xl font-semibold text-[#252422]">{t.nav.wishlist}</h1>
      </div>

      {loading ? (
        <div className="h-48 skeleton-shimmer" />
      ) : products.length === 0 ? (
        <div className="bg-white border border-[#C8B99F]/50 p-14 text-center space-y-4">
          <div className="w-14 h-14 mx-auto bg-[#F5F1E9] border border-[#C8B99F] flex items-center justify-center text-[#B49A70]">
            <Heart className="w-6 h-6" />
          </div>
          <p className="text-base text-[#252422]/75">{t.account.noWishlist}</p>
          <Link
            to="/catalog"
            className="inline-block px-6 py-3 bg-[#252422] text-[#F5F1E9] text-xs uppercase tracking-wider"
          >
            {t.cart.browseCatalog}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
