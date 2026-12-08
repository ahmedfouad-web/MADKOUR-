export interface ProductRow {
  id: string;
  code: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  category_id: string;
  price_per_sqm: number;
  discount_percent: number;
  sizes_json: string;
  color_en: string;
  color_ar: string;
  finish: 'Glossy' | 'Matte';
  box_coverage_sqm: number;
  pieces_per_box: number;
  stock_sqm: number;
  images_json: string;
  collection_tag: string;
  is_featured: number;
  is_best_seller: number;
  is_new_arrival: number;
  is_exclusive: number;
  is_demo: number;
  created_at: string;
  category_name_en?: string;
  category_name_ar?: string;
}

export function mapProductRow(row: ProductRow) {
  let sizes: string[] = [];
  let images: string[] = [];
  try {
    sizes = JSON.parse(row.sizes_json || '[]');
  } catch {
    sizes = [];
  }
  try {
    images = JSON.parse(row.images_json || '[]');
  } catch {
    images = [];
  }
  const effectivePricePerSqm =
    row.discount_percent > 0
      ? Math.round(row.price_per_sqm * (1 - row.discount_percent / 100) * 100) / 100
      : row.price_per_sqm;

  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    descriptionEn: row.description_en,
    descriptionAr: row.description_ar,
    categoryId: row.category_id,
    categoryNameEn: row.category_name_en ?? '',
    categoryNameAr: row.category_name_ar ?? '',
    pricePerSqm: row.price_per_sqm,
    discountPercent: row.discount_percent,
    effectivePricePerSqm,
    sizes,
    colorEn: row.color_en,
    colorAr: row.color_ar,
    finish: row.finish,
    boxCoverageSqm: row.box_coverage_sqm,
    piecesPerBox: row.pieces_per_box,
    stockSqm: row.stock_sqm,
    images,
    collectionTag: row.collection_tag,
    isFeatured: Boolean(row.is_featured),
    isBestSeller: Boolean(row.is_best_seller),
    isNewArrival: Boolean(row.is_new_arrival),
    isExclusive: Boolean(row.is_exclusive),
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
  };
}

export interface CategoryRow {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  image_url: string;
  sort_order: number;
}

export function mapCategoryRow(row: CategoryRow) {
  return {
    id: row.id,
    slug: row.slug,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    descriptionEn: row.description_en,
    descriptionAr: row.description_ar,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
  };
}
