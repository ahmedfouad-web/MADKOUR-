import type { AdminOverview, Category, CustomerSummary, Order, Product, User } from '../types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  getMe: () => request<{ user: User | null }>('/api/auth/me'),
  login: (payload: { email: string; password: string }) =>
    request<{ user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  adminLogin: (payload: { email: string; password: string }) =>
    request<{ user: User }>('/api/auth/admin-login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city?: string;
    address?: string;
  }) => request<{ user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  updateProfile: (payload: { fullName: string; phone: string; city: string; address: string }) =>
    request<{ user: User }>('/api/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Categories
  getCategories: () => request<{ categories: Category[] }>('/api/categories'),
  createCategory: (payload: Partial<Category>) =>
    request<{ category: Category }>('/api/categories', { method: 'POST', body: JSON.stringify(payload) }),

  // Products
  getProducts: (params?: Record<string, string>) => {
    const qs = params ? new URLSearchParams(params).toString() : '';
    return request<{ products: Product[] }>(`/api/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (slugOrId: string) =>
    request<{ product: Product; related: Product[] }>(`/api/products/${encodeURIComponent(slugOrId)}`),
  createProduct: (payload: Record<string, unknown>) =>
    request<{ product: Product }>('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: string, payload: Record<string, unknown>) =>
    request<{ product: Product }>(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id: string) =>
    request<{ ok: boolean }>(`/api/products/${id}`, { method: 'DELETE' }),
  uploadProductImage: (filename: string, dataUrl: string) =>
    request<{ url: string }>('/api/products/upload-image', {
      method: 'POST',
      body: JSON.stringify({ filename, dataUrl }),
    }),

  // Orders
  getPaymentConfig: () =>
    request<{ onlinePaymentEnabled: boolean; whatsappNumber: string }>('/api/orders/payment-config'),
  createOrder: (payload: {
    customerName: string;
    customerPhone: string;
    city: string;
    address: string;
    notes?: string;
    deliveryMethod: 'home_delivery' | 'showroom_pickup';
    paymentMethod: 'cod' | 'online_card';
    items: Array<{ productId: string; selectedSize: string; boxesCount: number }>;
  }) => request<{ order: Order }>('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  trackOrder: (orderNumber: string, phone: string) =>
    request<{ order: Order }>(
      `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`
    ),
  getMyOrders: () => request<{ orders: Order[] }>('/api/orders/my'),
  getAllOrders: () => request<{ orders: Order[] }>('/api/orders'),
  updateOrderStatus: (id: string, status: string) =>
    request<{ order: Order }>(`/api/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Wishlist
  getWishlist: () => request<{ products: Product[] }>('/api/wishlist'),
  toggleWishlist: (productId: string) =>
    request<{ saved: boolean }>('/api/wishlist/toggle', { method: 'POST', body: JSON.stringify({ productId }) }),

  // Contact
  submitContact: (payload: { name: string; phone: string; email?: string; subject?: string; message: string }) =>
    request<{ ok: boolean; id: string }>('/api/contact', { method: 'POST', body: JSON.stringify(payload) }),
  getContactMessages: () =>
    request<{
      messages: Array<{
        id: string;
        name: string;
        phone: string;
        email: string;
        subject: string;
        message: string;
        created_at: string;
      }>;
    }>('/api/contact'),

  // Admin
  getAdminOverview: () => request<AdminOverview>('/api/admin/overview'),
  getCustomers: () => request<{ customers: CustomerSummary[] }>('/api/customers'),
  getCustomerOrders: (customerId: string) =>
    request<{ orders: Array<Record<string, unknown>> }>(`/api/customers/${customerId}/orders`),
};
