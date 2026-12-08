import { useMemo, useState } from 'react';
import { Calculator, Check, Layers, Package } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { calculateCeramicQuantity, type WastePercent } from '../utils/calculator';
import { formatCurrency, formatNumber } from '../utils/format';

interface QuantityCalculatorProps {
  boxCoverageSqm: number;
  piecesPerBox: number;
  pricePerSqm: number;
  onApplyBoxes: (boxes: number) => void;
}

export function QuantityCalculator({
  boxCoverageSqm,
  piecesPerBox,
  pricePerSqm,
  onApplyBoxes,
}: QuantityCalculatorProps) {
  const { lang, t } = useLanguage();
  const [areaInput, setAreaInput] = useState<string>('24');
  const [wastePercent, setWastePercent] = useState<WastePercent>(10);
  const [appliedFlash, setAppliedFlash] = useState(false);

  const numericArea = Number.parseFloat(areaInput) || 0;

  const result = useMemo(
    () =>
      calculateCeramicQuantity({
        requiredAreaSqm: numericArea,
        boxCoverageSqm,
        piecesPerBox,
        pricePerSqm,
        wastePercent,
      }),
    [numericArea, boxCoverageSqm, piecesPerBox, pricePerSqm, wastePercent]
  );

  const handleApply = () => {
    if (result.boxesRequired <= 0) return;
    onApplyBoxes(result.boxesRequired);
    setAppliedFlash(true);
    setTimeout(() => setAppliedFlash(false), 1800);
  };

  const wasteOptions: Array<{ value: WastePercent; label: string }> = [
    { value: 0, label: t.calculator.noWaste },
    { value: 5, label: t.calculator.waste5 },
    { value: 10, label: t.calculator.waste10 },
  ];

  return (
    <section
      aria-label={t.calculator.title}
      className="bg-[#F5F1E9] border border-[#C8B99F] p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-[#252422] text-[#B49A70] flex items-center justify-center shrink-0">
          <Calculator className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-[#252422]">{t.calculator.title}</h3>
          <p className="text-xs sm:text-sm text-[#252422]/70 mt-0.5">{t.calculator.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-[#252422]/80 mb-2">
            {t.calculator.areaLabel}
          </label>
          <div className="relative">
            <input
              type="number"
              min="0"
              step="0.5"
              value={areaInput}
              onChange={(e) => setAreaInput(e.target.value)}
              placeholder={t.calculator.areaPlaceholder}
              className="w-full bg-white border border-[#C8B99F] px-3.5 py-2.5 text-sm text-[#252422] focus:outline-none focus:border-[#252422]"
            />
            <span className="absolute inset-y-0 end-3 flex items-center text-xs text-[#252422]/55 pointer-events-none">
              {t.product.sqm}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-[#252422]/80 mb-2">
            {t.calculator.wasteLabel}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {wasteOptions.map((opt) => {
              const active = wastePercent === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setWastePercent(opt.value)}
                  className={`px-2 py-2.5 text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]'
                      : 'bg-white text-[#252422] border-[#C8B99F] hover:border-[#252422]'
                  }`}
                >
                  +{opt.value}%
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Calculation Output */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-[#C8B99F]/60 p-4">
        <div>
          <span className="text-[11px] text-[#252422]/60 flex items-center gap-1">
            <Package className="w-3.5 h-3.5 text-[#B49A70]" />
            {t.calculator.boxesRequired}
          </span>
          <p className="text-lg font-semibold text-[#252422] mt-1">
            {formatNumber(result.boxesRequired, lang)}{' '}
            <span className="text-xs font-normal text-[#252422]/70">{t.calculator.boxesUnit}</span>
          </p>
        </div>

        <div>
          <span className="text-[11px] text-[#252422]/60 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#B49A70]" />
            {t.calculator.totalCoveredArea}
          </span>
          <p className="text-lg font-semibold text-[#252422] mt-1">
            {formatNumber(result.totalCoveredSqm, lang)}{' '}
            <span className="text-xs font-normal text-[#252422]/70">{t.product.sqm}</span>
          </p>
        </div>

        <div>
          <span className="text-[11px] text-[#252422]/60">{t.calculator.totalPieces}</span>
          <p className="text-lg font-semibold text-[#252422] mt-1">
            {formatNumber(result.totalPieces, lang)}{' '}
            <span className="text-xs font-normal text-[#252422]/70">{t.calculator.piecesUnit}</span>
          </p>
        </div>

        <div>
          <span className="text-[11px] text-[#252422]/60">{t.calculator.estimatedTotal}</span>
          <p className="text-lg font-semibold text-[#B49A70] mt-1">
            {formatCurrency(result.totalPrice, lang)}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleApply}
        disabled={result.boxesRequired <= 0}
        className="w-full py-2.5 px-4 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] disabled:opacity-40 text-xs sm:text-sm font-medium tracking-wider uppercase transition-colors flex items-center justify-center gap-2"
      >
        {appliedFlash ? (
          <>
            <Check className="w-4 h-4 text-[#B49A70]" />
            {lang === 'ar' ? 'تم اعتماد الكمية' : 'Quantity Applied'}
          </>
        ) : (
          `${t.calculator.applyToOrder} (${result.boxesRequired} ${t.calculator.boxesUnit})`
        )}
      </button>
    </section>
  );
}
