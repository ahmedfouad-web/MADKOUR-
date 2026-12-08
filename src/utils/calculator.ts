export type WastePercent = 0 | 5 | 10;

export interface CalculatorResult {
  requestedAreaSqm: number;
  wastePercent: WastePercent;
  adjustedAreaSqm: number;
  boxesRequired: number;
  totalCoveredSqm: number;
  totalPieces: number;
  totalPrice: number;
}

export function calculateCeramicQuantity(params: {
  requiredAreaSqm: number;
  boxCoverageSqm: number;
  piecesPerBox: number;
  pricePerSqm: number;
  wastePercent: WastePercent;
}): CalculatorResult {
  const safeArea = Math.max(0, Number.isFinite(params.requiredAreaSqm) ? params.requiredAreaSqm : 0);
  const safeCoverage = Math.max(0.01, params.boxCoverageSqm || 1);
  const safePieces = Math.max(1, params.piecesPerBox || 1);
  const safePrice = Math.max(0, params.pricePerSqm || 0);

  if (safeArea === 0) {
    return {
      requestedAreaSqm: 0,
      wastePercent: params.wastePercent,
      adjustedAreaSqm: 0,
      boxesRequired: 0,
      totalCoveredSqm: 0,
      totalPieces: 0,
      totalPrice: 0,
    };
  }

  const adjustedAreaSqm = Math.round(safeArea * (1 + params.wastePercent / 100) * 100) / 100;
  // Use tiny epsilon to avoid floating point 1.44 * 2 / 1.44 = 2.0000000000000004 rounding up
  const boxesRequired = Math.max(1, Math.ceil(adjustedAreaSqm / safeCoverage - 1e-6));
  const totalCoveredSqm = Math.round(boxesRequired * safeCoverage * 100) / 100;
  const totalPieces = boxesRequired * safePieces;
  const totalPrice = Math.round(totalCoveredSqm * safePrice * 100) / 100;

  return {
    requestedAreaSqm: safeArea,
    wastePercent: params.wastePercent,
    adjustedAreaSqm,
    boxesRequired,
    totalCoveredSqm,
    totalPieces,
    totalPrice,
  };
}
