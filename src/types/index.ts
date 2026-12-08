export type Language = 'ar' | 'en';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  city: string;
  address: string;
}

export interface Category {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  imageUrl: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  code: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  categoryId: string;
  categoryNameEn: string;
  categoryNameAr: string;
  pricePerSqm: number;
  discountPercent: number;
  effectivePricePerSqm: number;
  sizes: string[];
  colorEn: string;
  colorAr: string;
  finish: 'Glossy' | 'Matte';
  boxCoverageSqm: number;
  piecesPerBox: number;
  stockSqm: number;
  images: string[];
  collectionTag: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isExclusive: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  code: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  imageUrl: string;
  selectedSize: string;
  colorEn: string;
  colorAr: string;
  finish: 'Glossy' | 'Matte';
  boxCoverageSqm: number;
  piecesPerBox: number;
  effectivePricePerSqm: number;
  stockSqm: number;
  boxesCount: number;
}

export interface OrderItem {
  id: string;
  productId: string | null;
  productCode: string;
  productNameEn: string;
  productNameAr: string;
  selectedSize: string;
  boxesCount: number;
  coveredSqm: number;
  unitPricePerSqm: number;
  lineTotal: number;
  imageUrl: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  notes: string;
  deliveryMethod: 'home_delivery' | 'showroom_pickup';
  paymentMethod: 'cod' | 'online_card';
  paymentStatus: string;
  status: OrderStatus;
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export interface CustomerSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  createdAt: string;
  ordersCount: number;
  totalSpent: number;
}

export interface AdminOverview {
  totalSales: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  totalCustomers: number;
  bestSellingProducts: Array<{
    id: string;
    code: string;
    name_en: string;
    name_ar: string;
    price_per_sqm: number;
    stock_sqm: number;
    sold_sqm: number;
    revenue: number;
  }>;
}
