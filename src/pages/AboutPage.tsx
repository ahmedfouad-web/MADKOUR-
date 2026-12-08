import { Award, Compass, Layers, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

export function AboutPage() {
  const { lang, t } = useLanguage();

  const pillars = [
    { icon: Compass, title: t.about.visionTitle, desc: t.about.visionDesc },
    { icon: Award, title: t.about.qualityTitle, desc: t.about.qualityDesc },
    { icon: Users, title: t.about.satisfactionTitle, desc: t.about.satisfactionDesc },
    { icon: Layers, title: t.about.collectionsTitle, desc: t.about.collectionsDesc },
  ];

  return (
    <div className="pb-20 space-y-16">
      <section className="bg-[#252422] text-[#F5F1E9] py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-5">
          <span className="text-xs uppercase tracking-[0.25em] text-[#B49A70] font-semibold">
            {t.about.eyebrow}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-semibold leading-tight">
            {t.about.headline}
          </h1>
          {lang === 'ar' && (
            <p className="text-xl sm:text-2xl text-[#C8B99F]">{t.about.headlineAr}</p>
          )}
          <p className="text-sm sm:text-base text-[#F5F1E9]/80 max-w-2xl mx-auto leading-relaxed">
            {t.about.intro}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="aspect-[4/3] overflow-hidden border border-[#C8B99F]/60">
          <img
            src="/images/about-showroom.jpg"
            alt="MADKOUR Showroom"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white border border-[#C8B99F]/50 p-6 space-y-3">
                <div className="w-10 h-10 bg-[#F5F1E9] border border-[#C8B99F] flex items-center justify-center text-[#B49A70]">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-semibold text-[#252422]">{item.title}</h2>
                <p className="text-xs text-[#252422]/70 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 text-center space-y-5">
        <Link
          to="/catalog"
          className="inline-block px-8 py-3.5 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] text-xs uppercase tracking-wider font-semibold"
        >
          {t.hero.exploreProducts}
        </Link>
      </section>
    </div>
  );
}
