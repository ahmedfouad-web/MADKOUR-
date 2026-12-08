import {
  BarChart3,
  Edit3,
  FolderPlus,
  LogOut,
  Mail,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';
import type { AdminOverview, Category, CustomerSummary, Order, Product } from '../types';
import { formatCurrency, formatDate, formatNumber } from '../utils/format';

type AdminTab = 'overview' | 'products' | 'orders' | 'customers' | 'messages';

interface ProductFormState {
  id?: string;
  code: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  categoryId: string;
  pricePerSqm: string;
  discountPercent: string;
  sizesText: string;
  colorEn: string;
  colorAr: string;
  finish: 'Glossy' | 'Matte';
  boxCoverageSqm: string;
  piecesPerBox: string;
  stockSqm: string;
  collectionTag: string;
  images: string[];
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isExclusive: boolean;
  isDemo: boolean;
}

const EMPTY_FORM: ProductFormState = {
  code: '',
  nameEn: '',
  nameAr: '',
  descriptionEn: '',
  descriptionAr: '',
  categoryId: 'porcelain',
  pricePerSqm: '',
  discountPercent: '0',
  sizesText: '60x120, 120x120',
  colorEn: 'Warm Ivory',
  colorAr: 'عاجي دافئ',
  finish: 'Matte',
  boxCoverageSqm: '1.44',
  piecesPerBox: '2',
  stockSqm: '100',
  collectionTag: '',
  images: ['/images/cat-porcelain.jpg'],
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: true,
  isExclusive: false,
  isDemo: false,
};

export function AdminDashboardPage() {
  const { lang, t } = useLanguage();
  const { logout } = useAuth();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [messages, setMessages] = useState<
    Array<{ id: string; name: string; phone: string; email: string; subject: string; message: string; created_at: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Product Form Modal
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category Form
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatAr, setNewCatAr] = useState('');

  // Selected Order Detail & Customer History
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedCustomerOrders, setSelectedCustomerOrders] = useState<{
    customer: CustomerSummary;
    orders: Array<Record<string, unknown>>;
  } | null>(null);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, prod, cat, ord, cust, msg] = await Promise.all([
        api.getAdminOverview(),
        api.getProducts(),
        api.getCategories(),
        api.getAllOrders(),
        api.getCustomers(),
        api.getContactMessages(),
      ]);
      setOverview(ov);
      setProducts(prod.products);
      setCategories(cat.categories);
      setOrders(ord.orders);
      setCustomers(cust.customers);
      setMessages(msg.messages);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreateModal = () => {
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id || 'porcelain' });
    setFormOpen(true);
  };

  const openEditModal = (p: Product) => {
    setForm({
      id: p.id,
      code: p.code,
      nameEn: p.nameEn,
      nameAr: p.nameAr,
      descriptionEn: p.descriptionEn,
      descriptionAr: p.descriptionAr,
      categoryId: p.categoryId,
      pricePerSqm: String(p.pricePerSqm),
      discountPercent: String(p.discountPercent),
      sizesText: p.sizes.join(', '),
      colorEn: p.colorEn,
      colorAr: p.colorAr,
      finish: p.finish,
      boxCoverageSqm: String(p.boxCoverageSqm),
      piecesPerBox: String(p.piecesPerBox),
      stockSqm: String(p.stockSqm),
      collectionTag: p.collectionTag,
      images: p.images.length ? p.images : ['/images/cat-porcelain.jpg'],
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isExclusive: p.isExclusive,
      isDemo: p.isDemo,
    });
    setFormOpen(true);
  };

  const handleImageFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read image file'));
          reader.readAsDataURL(file);
        });
        const res = await api.uploadProductImage(file.name, dataUrl);
        uploadedUrls.push(res.url);
      }
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    setError('');
    try {
      const payload = {
        code: form.code,
        nameEn: form.nameEn,
        nameAr: form.nameAr,
        descriptionEn: form.descriptionEn,
        descriptionAr: form.descriptionAr,
        categoryId: form.categoryId,
        pricePerSqm: Number(form.pricePerSqm),
        discountPercent: Number(form.discountPercent || 0),
        sizes: form.sizesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        colorEn: form.colorEn,
        colorAr: form.colorAr,
        finish: form.finish,
        boxCoverageSqm: Number(form.boxCoverageSqm),
        piecesPerBox: Number(form.piecesPerBox),
        stockSqm: Number(form.stockSqm),
        collectionTag: form.collectionTag,
        images: form.images,
        isFeatured: form.isFeatured,
        isBestSeller: form.isBestSeller,
        isNewArrival: form.isNewArrival,
        isExclusive: form.isExclusive,
        isDemo: form.isDemo,
      };

      if (form.id) {
        await api.updateProduct(form.id, payload);
      } else {
        await api.createProduct(payload);
      }
      setFormOpen(false);
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm(lang === 'ar' ? 'هل تريد حذف هذا المنتج؟' : 'Delete this product?')) return;
    setError('');
    try {
      await api.deleteProduct(id);
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatEn.trim() || !newCatAr.trim()) return;
    setError('');
    try {
      await api.createCategory({ nameEn: newCatEn, nameAr: newCatAr });
      setNewCatEn('');
      setNewCatAr('');
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleOrderStatus = async (orderId: string, status: string) => {
    setError('');
    try {
      await api.updateOrderStatus(orderId, status);
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleInspectCustomer = async (customer: CustomerSummary) => {
    setError('');
    try {
      const res = await api.getCustomerOrders(customer.id);
      setSelectedCustomerOrders({ customer, orders: res.orders });
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-[#252422] text-[#F5F1E9] p-6 flex flex-wrap items-center justify-between gap-4 border border-[#B49A70]/40">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#B49A70]">
            MADKOUR | مدكور
          </span>
          <h1 className="text-2xl font-semibold mt-0.5">{t.admin.dashboardTitle}</h1>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#F5F1E9]/30 hover:border-[#B49A70] text-xs uppercase tracking-wider"
        >
          <LogOut className="w-4 h-4 text-[#B49A70]" />
          <span>{t.nav.logout}</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 text-sm">{error}</div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#C8B99F]/50 pb-4">
        {(
          [
            { id: 'overview', label: t.admin.overview, icon: BarChart3 },
            { id: 'products', label: t.admin.products, icon: Package },
            { id: 'orders', label: t.admin.orders, icon: ShoppingCart },
            { id: 'customers', label: t.admin.customers, icon: Users },
            { id: 'messages', label: t.admin.messages, icon: Mail },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
                tab === item.id
                  ? 'bg-[#252422] text-[#F5F1E9] border-[#252422]'
                  : 'bg-white text-[#252422] border-[#C8B99F] hover:border-[#252422]'
              }`}
            >
              <Icon className="w-4 h-4 text-[#B49A70]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="h-64 skeleton-shimmer" />
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && overview && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white border border-[#C8B99F]/60 p-5">
                  <span className="text-xs text-[#252422]/60">{t.admin.totalSales}</span>
                  <p className="text-2xl font-semibold text-[#252422] mt-1">
                    {formatCurrency(overview.totalSales, lang)}
                  </p>
                </div>
                <div className="bg-white border border-[#C8B99F]/60 p-5">
                  <span className="text-xs text-[#252422]/60">{t.admin.totalOrders}</span>
                  <p className="text-2xl font-semibold text-[#252422] mt-1">
                    {formatNumber(overview.totalOrders, lang)}
                  </p>
                </div>
                <div className="bg-white border border-[#C8B99F]/60 p-5">
                  <span className="text-xs text-[#252422]/60">{t.admin.pendingOrders}</span>
                  <p className="text-2xl font-semibold text-[#B49A70] mt-1">
                    {formatNumber(overview.pendingOrders, lang)}
                  </p>
                </div>
                <div className="bg-white border border-[#C8B99F]/60 p-5">
                  <span className="text-xs text-[#252422]/60">{t.admin.totalProducts}</span>
                  <p className="text-2xl font-semibold text-[#252422] mt-1">
                    {formatNumber(overview.totalProducts, lang)}
                  </p>
                </div>
                <div className="bg-white border border-[#C8B99F]/60 p-5">
                  <span className="text-xs text-[#252422]/60">{t.admin.totalCustomers}</span>
                  <p className="text-2xl font-semibold text-[#252422] mt-1">
                    {formatNumber(overview.totalCustomers, lang)}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#C8B99F]/60 p-6 space-y-4">
                <h2 className="text-lg font-semibold text-[#252422]">{t.admin.bestSellers}</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-start">
                    <thead className="bg-[#F5F1E9] text-[#252422]/75">
                      <tr>
                        <th className="p-3 text-start">{t.product.code}</th>
                        <th className="p-3 text-start">{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                        <th className="p-3 text-start">{t.product.perSqm}</th>
                        <th className="p-3 text-start">{lang === 'ar' ? 'المخزون (م²)' : 'Stock (m²)'}</th>
                        <th className="p-3 text-start">{lang === 'ar' ? 'مبيعات (م²)' : 'Sold (m²)'}</th>
                        <th className="p-3 text-start">{lang === 'ar' ? 'الإيرادات' : 'Revenue'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C8B99F]/30">
                      {overview.bestSellingProducts.map((bp) => (
                        <tr key={bp.id}>
                          <td className="p-3 font-mono text-xs text-[#B49A70]">{bp.code}</td>
                          <td className="p-3 font-medium">{lang === 'ar' ? bp.name_ar : bp.name_en}</td>
                          <td className="p-3">{formatCurrency(bp.price_per_sqm, lang)}</td>
                          <td className="p-3">{formatNumber(bp.stock_sqm, lang)}</td>
                          <td className="p-3">{formatNumber(bp.sold_sqm, lang)}</td>
                          <td className="p-3 font-semibold">{formatCurrency(bp.revenue, lang)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS & CATEGORIES */}
          {tab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="px-5 py-2.5 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 text-[#B49A70]" />
                  <span>{t.admin.addProduct}</span>
                </button>

                {/* Quick Add Category */}
                <form onSubmit={handleCreateCategory} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Category EN"
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    className="bg-white border border-[#C8B99F] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="اسم الفئة عربي"
                    value={newCatAr}
                    onChange={(e) => setNewCatAr(e.target.value)}
                    className="bg-white border border-[#C8B99F] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 bg-white border border-[#252422] text-xs font-medium inline-flex items-center gap-1"
                  >
                    <FolderPlus className="w-3.5 h-3.5 text-[#B49A70]" />
                    <span>{lang === 'ar' ? 'إضافة فئة' : 'Add Category'}</span>
                  </button>
                </form>
              </div>

              <div className="bg-white border border-[#C8B99F]/60 overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="bg-[#F5F1E9] text-[#252422]/75">
                    <tr>
                      <th className="p-3 text-start">{t.product.code}</th>
                      <th className="p-3 text-start">{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                      <th className="p-3 text-start">{t.product.category}</th>
                      <th className="p-3 text-start">{t.product.perSqm}</th>
                      <th className="p-3 text-start">{lang === 'ar' ? 'المخزون' : 'Stock'}</th>
                      <th className="p-3 text-start">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C8B99F]/30">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3 font-mono text-xs text-[#B49A70]">{p.code}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <img src={p.images[0]} alt="" className="w-10 h-10 object-cover bg-[#eae4d8]" />
                            <div>
                              <span className="font-medium block">{lang === 'ar' ? p.nameAr : p.nameEn}</span>
                              <span className="text-[11px] text-[#252422]/55">
                                {p.isFeatured ? '★ Featured ' : ''}
                                {p.discountPercent > 0 ? `-${p.discountPercent}% ` : ''}
                                {p.isDemo ? '(Demo)' : ''}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">{lang === 'ar' ? p.categoryNameAr : p.categoryNameEn}</td>
                        <td className="p-3">{formatCurrency(p.effectivePricePerSqm, lang)}</td>
                        <td className="p-3">
                          {formatNumber(p.stockSqm, lang)} {t.product.sqm}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="p-1.5 border border-[#C8B99F] hover:border-[#252422]"
                              aria-label={t.admin.editProduct}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50"
                              aria-label={t.admin.deleteProduct}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#C8B99F]/60 overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="bg-[#F5F1E9] text-[#252422]/75">
                    <tr>
                      <th className="p-3 text-start">{t.confirmation.orderNumber}</th>
                      <th className="p-3 text-start">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                      <th className="p-3 text-start">{t.checkout.city}</th>
                      <th className="p-3 text-start">{t.checkout.total}</th>
                      <th className="p-3 text-start">{t.confirmation.status}</th>
                      <th className="p-3 text-start">{t.admin.orderStatusUpdate}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C8B99F]/30">
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="font-mono font-semibold text-[#B49A70] underline"
                          >
                            {ord.orderNumber}
                          </button>
                          <span className="block text-[11px] text-[#252422]/55">
                            {formatDate(ord.createdAt, lang)}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-medium block">{ord.customerName}</span>
                          <span className="text-[11px] text-[#252422]/60" dir="ltr">
                            {ord.customerPhone}
                          </span>
                        </td>
                        <td className="p-3">{ord.city}</td>
                        <td className="p-3 font-semibold">{formatCurrency(ord.total, lang)}</td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 bg-[#F5F1E9] border border-[#C8B99F] text-xs">
                            {t.tracking.statusSteps[ord.status]}
                          </span>
                        </td>
                        <td className="p-3">
                          <select
                            value={ord.status}
                            onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                            className="bg-white border border-[#C8B99F] px-2.5 py-1.5 text-xs"
                          >
                            {(['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'] as const).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {t.tracking.statusSteps[st]}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedOrder && (
                <div className="bg-white border border-[#252422] p-6 space-y-4">
                  <div className="flex justify-between items-center border-b border-[#C8B99F]/40 pb-3">
                    <h3 className="font-semibold text-[#252422]">
                      {selectedOrder.orderNumber} — {selectedOrder.customerName}
                    </h3>
                    <button type="button" onClick={() => setSelectedOrder(null)}>
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#252422]/75">
                    {selectedOrder.city} — {selectedOrder.address} | {selectedOrder.customerPhone}
                  </p>
                  {selectedOrder.notes && (
                    <p className="text-xs bg-[#F5F1E9] p-3 text-[#252422]/80">{selectedOrder.notes}</p>
                  )}
                  <div className="space-y-2 text-xs">
                    {selectedOrder.items.map((it) => (
                      <div key={it.id} className="flex justify-between border-b border-[#C8B99F]/20 pb-2">
                        <span>
                          {lang === 'ar' ? it.productNameAr : it.productNameEn} ({it.selectedSize}) ×{' '}
                          {it.boxesCount} {t.product.boxes} ({it.coveredSqm} {t.product.sqm})
                        </span>
                        <span className="font-semibold">{formatCurrency(it.lineTotal, lang)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CUSTOMERS */}
          {tab === 'customers' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#C8B99F]/60 overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="bg-[#F5F1E9] text-[#252422]/75">
                    <tr>
                      <th className="p-3 text-start">{t.account.fullName}</th>
                      <th className="p-3 text-start">{t.account.email}</th>
                      <th className="p-3 text-start">{t.account.phone}</th>
                      <th className="p-3 text-start">{t.admin.totalOrders}</th>
                      <th className="p-3 text-start">{lang === 'ar' ? 'إجمالي المشتريات' : 'Total Spent'}</th>
                      <th className="p-3 text-start">{t.admin.customerHistory}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C8B99F]/30">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="p-3 font-medium">{c.fullName}</td>
                        <td className="p-3">{c.email}</td>
                        <td className="p-3" dir="ltr">
                          {c.phone}
                        </td>
                        <td className="p-3">{c.ordersCount}</td>
                        <td className="p-3 font-semibold">{formatCurrency(c.totalSpent, lang)}</td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => handleInspectCustomer(c)}
                            className="text-xs text-[#B49A70] underline font-medium"
                          >
                            {t.admin.customerHistory}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedCustomerOrders && (
                <div className="bg-white border border-[#252422] p-6 space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold">
                      {selectedCustomerOrders.customer.fullName} — {t.admin.customerHistory}
                    </h3>
                    <button type="button" onClick={() => setSelectedCustomerOrders(null)}>
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  {selectedCustomerOrders.orders.length === 0 ? (
                    <p className="text-xs text-[#252422]/60">{t.account.noOrders}</p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {selectedCustomerOrders.orders.map((ord) => (
                        <div key={String(ord.id)} className="flex justify-between border-b border-[#C8B99F]/30 pb-2">
                          <span>
                            {String(ord.order_number)} · {String(ord.status)}
                          </span>
                          <span className="font-semibold">{formatCurrency(Number(ord.total), lang)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: MESSAGES */}
          {tab === 'messages' && (
            <div className="space-y-3">
              {messages.map((m) => (
                <div key={m.id} className="bg-white border border-[#C8B99F]/60 p-5 space-y-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong className="text-sm text-[#252422]">
                      {m.name} {m.subject ? `— ${m.subject}` : ''}
                    </strong>
                    <span className="text-xs text-[#252422]/55">{formatDate(m.created_at, lang)}</span>
                  </div>
                  <p className="text-xs text-[#B49A70]" dir="ltr">
                    {m.phone} {m.email ? `· ${m.email}` : ''}
                  </p>
                  <p className="text-sm text-[#252422]/80">{m.message}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Product Create/Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-[#252422]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#C8B99F] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#C8B99F]/40 pb-3">
              <h2 className="text-xl font-semibold text-[#252422]">
                {form.id ? t.admin.editProduct : t.admin.addProduct}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">{t.product.code} *</label>
                  <input
                    required
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Name (EN) *</label>
                  <input
                    required
                    type="text"
                    value={form.nameEn}
                    onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">الاسم (عربي) *</label>
                  <input
                    required
                    type="text"
                    value={form.nameAr}
                    onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Description (EN)</label>
                  <textarea
                    rows={2}
                    value={form.descriptionEn}
                    onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">الوصف (عربي)</label>
                  <textarea
                    rows={2}
                    value={form.descriptionAr}
                    onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">{t.product.category} *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'ar' ? c.nameAr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Price / m² *</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={form.pricePerSqm}
                    onChange={(e) => setForm({ ...form, pricePerSqm: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Discount %</label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    value={form.discountPercent}
                    onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">{t.product.finish}</label>
                  <select
                    value={form.finish}
                    onChange={(e) => setForm({ ...form, finish: e.target.value as 'Glossy' | 'Matte' })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  >
                    <option value="Matte">Matte</option>
                    <option value="Glossy">Glossy</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Box m² *</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={form.boxCoverageSqm}
                    onChange={(e) => setForm({ ...form, boxCoverageSqm: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Pieces / Box *</label>
                  <input
                    required
                    type="number"
                    value={form.piecesPerBox}
                    onChange={(e) => setForm({ ...form, piecesPerBox: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Stock m² *</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={form.stockSqm}
                    onChange={(e) => setForm({ ...form, stockSqm: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Sizes (comma)</label>
                  <input
                    type="text"
                    value={form.sizesText}
                    onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Color (EN)</label>
                  <input
                    type="text"
                    value={form.colorEn}
                    onChange={(e) => setForm({ ...form, colorEn: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">اللون (عربي)</label>
                  <input
                    type="text"
                    value={form.colorAr}
                    onChange={(e) => setForm({ ...form, colorAr: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Collection Tag</label>
                  <input
                    type="text"
                    value={form.collectionTag}
                    onChange={(e) => setForm({ ...form, collectionTag: e.target.value })}
                    className="w-full border border-[#C8B99F] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Multiple Images Upload */}
              <div className="space-y-2 border border-[#C8B99F]/60 p-4 bg-[#F5F1E9]/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{t.admin.uploadImages}</span>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#252422] text-[#F5F1E9] text-xs">
                    <Upload className="w-3.5 h-3.5 text-[#B49A70]" />
                    <span>{uploading ? '...' : t.admin.uploadImages}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleImageFiles(e.target.files)}
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  {form.images.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative w-16 h-16 border border-[#C8B99F]">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute -top-2 -end-2 w-5 h-5 bg-red-700 text-white text-xs flex items-center justify-center rounded-full"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-xs">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isExclusive}
                    onChange={(e) => setForm({ ...form, isExclusive: e.target.checked })}
                  />
                  Exclusive
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isDemo}
                    onChange={(e) => setForm({ ...form, isDemo: e.target.checked })}
                  />
                  Demo Item
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#C8B99F]/40">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-5 py-2.5 border border-[#C8B99F] text-xs font-medium"
                >
                  {t.admin.cancel}
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 bg-[#252422] text-[#F5F1E9] text-xs uppercase tracking-wider font-semibold"
                >
                  {t.admin.saveProduct}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
