import { MapPin, Phone, Clock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { lang, t } = useLanguage();

  return (
    <footer className="bg-[#252422] text-[#F5F1E9] border-t border-[#B49A70]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-xs sm:text-sm text-[#F5F1E9]/70 leading-relaxed">
              {t.footer.description}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://wa.me/201001234567"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 border border-[#C8B99F]/35 text-xs hover:border-[#B49A70] hover:text-[#B49A70] transition-colors"
              >
                WhatsApp
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 border border-[#C8B99F]/35 text-xs hover:border-[#B49A70] hover:text-[#B49A70] transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 border border-[#C8B99F]/35 text-xs hover:border-[#B49A70] hover:text-[#B49A70] transition-colors"
              >
                Facebook
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#B49A70] font-semibold mb-4">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F5F1E9]/75">
              <li>
                <Link to="/catalog" className="hover:text-[#B49A70] transition-colors">
                  {t.nav.catalog}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#B49A70] transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#B49A70] transition-colors">
                  {t.nav.trackOrder}
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#B49A70] transition-colors">
                  {t.nav.account}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#B49A70] transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#B49A70] font-semibold mb-4">
              {t.footer.categoriesTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F5F1E9]/75">
              <li>
                <Link to="/catalog?category=floor-ceramic" className="hover:text-[#B49A70] transition-colors">
                  {lang === 'ar' ? 'سيراميك أرضيات' : 'Floor Ceramic'}
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=wall-ceramic" className="hover:text-[#B49A70] transition-colors">
                  {lang === 'ar' ? 'سيراميك حوائط' : 'Wall Ceramic'}
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=porcelain" className="hover:text-[#B49A70] transition-colors">
                  {lang === 'ar' ? 'بورسلين' : 'Porcelain'}
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=marble-designs" className="hover:text-[#B49A70] transition-colors">
                  {lang === 'ar' ? 'تصاميم رخامية' : 'Marble Designs'}
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=bathroom-tiles" className="hover:text-[#B49A70] transition-colors">
                  {lang === 'ar' ? 'بلاط حمامات' : 'Bathroom Tiles'}
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=kitchen-tiles" className="hover:text-[#B49A70] transition-colors">
                  {lang === 'ar' ? 'بلاط مطابخ' : 'Kitchen Tiles'}
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=outdoor-tiles" className="hover:text-[#B49A70] transition-colors">
                  {lang === 'ar' ? 'بلاط خارجي' : 'Outdoor Tiles'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom Contact */}
          <div className="space-y-3 text-sm text-[#F5F1E9]/75">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#B49A70] font-semibold mb-4">
              {t.footer.contactTitle}
            </h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#B49A70] shrink-0 mt-1" />
              <span>{t.contact.showroomAddress}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#B49A70] shrink-0" />
              <span dir="ltr">+20 100 123 4567</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#B49A70] shrink-0 mt-1" />
              <span className="text-xs leading-relaxed">{t.contact.hoursDetail}</span>
            </div>
            <div className="pt-3">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 text-xs text-[#C8B99F]/70 hover:text-[#B49A70] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.nav.admin}</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#F5F1E9]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F5F1E9]/55">
          <span>{t.footer.rights}</span>
          <span>MADKOUR Ceramic &amp; Porcelain Showroom</span>
        </div>
      </div>
    </footer>
  );
}
