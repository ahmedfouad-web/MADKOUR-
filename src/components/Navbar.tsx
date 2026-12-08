import { Globe, Heart, Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const { lang, toggleLang, t } = useLanguage();
  const { user } = useAuth();
  const { totalBoxes, setDrawerOpen } = useCart();
  const { wishlistIds } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/catalog', label: t.nav.catalog },
    { to: '/about', label: t.nav.about },
    { to: '/track-order', label: t.nav.trackOrder },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F5F1E9]/95 backdrop-blur-md border-b border-[#C8B99F]/45">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 text-[#252422] hover:text-[#B49A70]"
          aria-label="Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Brand Identity */}
        <BrandLogo />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm tracking-wide transition-colors relative py-1 ${
                  isActive
                    ? 'text-[#252422] font-semibold after:absolute after:bottom-0 after:inset-x-0 after:h-[1.5px] after:bg-[#B49A70]'
                    : 'text-[#252422]/75 hover:text-[#252422]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className="text-xs uppercase tracking-wider px-3 py-1 bg-[#252422] text-[#B49A70] border border-[#B49A70]/40"
            >
              {t.nav.admin}
            </NavLink>
          )}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#C8B99F] bg-white/80 hover:border-[#252422] text-xs font-medium text-[#252422] transition-colors"
            aria-label="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#B49A70]" />
            <span>{lang === 'ar' ? 'EN' : 'العربية'}</span>
          </button>

          <Link
            to="/wishlist"
            className="relative p-2 text-[#252422] hover:text-[#B49A70] transition-colors"
            aria-label={t.nav.wishlist}
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-[#B49A70] text-white text-[10px] flex items-center justify-center font-semibold">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/account"
            className="p-2 text-[#252422] hover:text-[#B49A70] transition-colors hidden sm:inline-flex items-center gap-1.5"
            aria-label={t.nav.account}
          >
            <UserIcon className="w-5 h-5" />
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative p-2 text-[#252422] hover:text-[#B49A70] transition-colors inline-flex items-center gap-1.5"
            aria-label={t.nav.cart}
          >
            <ShoppingBag className="w-5 h-5" />
            {totalBoxes > 0 && (
              <span className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-[#252422] text-[#F5F1E9] text-[10px] flex items-center justify-center font-semibold">
                {totalBoxes}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F5F1E9] border-t border-[#C8B99F]/40 px-4 py-5 space-y-2">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block py-2.5 px-3 text-sm ${
                  isActive ? 'bg-white text-[#252422] font-semibold border-s-2 border-[#B49A70]' : 'text-[#252422]/80'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/account"
            onClick={() => setMobileOpen(false)}
            className="block py-2.5 px-3 text-sm text-[#252422]/80"
          >
            {t.nav.account}
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-3 text-sm font-semibold text-[#B49A70]"
            >
              {t.nav.admin}
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
