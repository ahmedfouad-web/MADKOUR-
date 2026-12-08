import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
}

export function BrandLogo({ variant = 'dark', compact = false }: BrandLogoProps) {
  const textColor = variant === 'light' ? 'text-[#F5F1E9]' : 'text-[#252422]';
  const strokePrimary = variant === 'light' ? '#F5F1E9' : '#252422';

  return (
    <Link to="/" className="inline-flex items-center gap-3 group focus:outline-none">
      {/* Minimal Architectural Slab Monolith Symbol */}
      <svg
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-500 group-hover:scale-105"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="34" height="34" stroke={strokePrimary} strokeWidth="1.25" />
        <path d="M11 31V11L20 19L29 11V31" stroke={strokePrimary} strokeWidth="1.5" strokeLinecap="square" />
        <rect x="17.5" y="23.5" width="5" height="7.5" fill="#B49A70" />
        <line x1="3" y1="9" x2="9" y2="9" stroke="#B49A70" strokeWidth="1.25" />
      </svg>

      <div className="flex flex-col leading-none">
        <div className={`flex items-baseline gap-2 ${textColor}`}>
          <span className="font-editorial text-xl sm:text-2xl font-semibold tracking-[0.22em] uppercase">
            MADKOUR
          </span>
          <span className="text-[#B49A70] text-sm font-light">|</span>
          <span className="text-lg sm:text-xl font-semibold tracking-normal" style={{ fontFamily: 'Amiri, Cairo, serif' }}>
            مدكور
          </span>
        </div>
        {!compact && (
          <span className="text-[10px] tracking-[0.18em] uppercase text-[#B49A70] mt-1">
            CERAMIC &amp; PORCELAIN ATELIER
          </span>
        )}
      </div>
    </Link>
  );
}
