import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.js';
import { requireAdmin, requireAuth } from '../auth.js';
import type { ProductRow } from '../mappers.js';

export const ordersRouter = Router();

interface OrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  city: string;
  address: string;
  notes: string;
  delivery_method: string;
  payment_method: string;
  payment_status: string;
  status: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
}

interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string | null;
  product_code: string;
  product_name_en: string;
  product_name_ar: string;
  selected_size: string;
  boxes_count: number;
  covered_sqm: number;
  unit_price_per_sqm: number;
  line_total: number;
  image_url: string;
}

function hydrateOrder(row: OrderRow) {
  const items = db
    .prepare(`SELECT * FROM order_items WHERE order_id = ?`)
    .all(row.id) as unknown as OrderItemRow[];

  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    city: row.city,
    address: row.address,
    notes: row.notes,
    deliveryMethod: row.delivery_method,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    total: row.total,
    createdAt: row.created_at,
    items: items.map((it) => ({
      id: it.id,
      productId: it.product_id,
      productCode: it.product_code,
      productNameEn: it.product_name_en,
      productNameAr: it.product_name_ar,
      selectedSize: it.selected_size,
      boxesCount: it.boxes_count,
      coveredSqm: it.covered_sqm,
      unitPricePerSqm: it.unit_price_per_sqm,
      lineTotal: it.line_total,
      imageUrl: it.image_url,
    })),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `MDK-${y}${m}${d}-${suffix}`;
}

ordersRouter.get('/payment-config', (_req, res) => {
  const onlineEnabled = process.env.ONLINE_PAYMENT_ENABLED === 'true';
  res.json({
    onlinePaymentEnabled: onlineEnabled,
    whatsappNumber: process.env.SHOWROOM_WHATSAPP || '+201001234567',
  });
});

ordersRouter.post('/', (req, res) => {
  const {
    customerName,
    customerPhone,
    city,
    address,
    notes = '',
    deliveryMethod = 'home_delivery',
    paymentMethod = 'cod',
    items,
  } = req.body ?? {};

  if (!customerName || !customerPhone || !city || !address) {
    res.status(400).json({ error: 'Customer name, phone, city, and address are required' });
    return;
  }
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Order must contain at least one product' });
    return;
  }
  if (paymentMethod === 'online_card' && process.env.ONLINE_PAYMENT_ENABLED !== 'true') {
    res.status(400).json({ error: 'Online payment gateway is not configured. Please use Cash on Delivery.' });
    return;
  }

  try {
    db.exec('BEGIN');

    let subtotal = 0;
    const preparedItems: Array<{
      id: string;
      productId: string;
      code: string;
      nameEn: string;
      nameAr: string;
      selectedSize: string;
      boxesCount: number;
      coveredSqm: number;
      unitPrice: number;
      lineTotal: number;
      imageUrl: string;
    }> = [];

    for (const rawItem of items) {
      const boxesCount = Math.max(1, Math.floor(Number(rawItem.boxesCount)));
      const product = db
        .prepare(`SELECT * FROM products WHERE id = ?`)
        .get(rawItem.productId) as unknown as ProductRow | undefined;

      if (!product) {
        throw new Error(`Product not found: ${rawItem.productId}`);
      }

      const coveredSqm = Math.round(boxesCount * product.box_coverage_sqm * 100) / 100;
      if (coveredSqm > product.stock_sqm) {
        throw new Error(`Insufficient stock for ${product.name_en} (${product.stock_sqm} m² available)`);
      }

      const unitPrice =
        product.discount_percent > 0
          ? Math.round(product.price_per_sqm * (1 - product.discount_percent / 100) * 100) / 100
          : product.price_per_sqm;
      const lineTotal = Math.round(coveredSqm * unitPrice * 100) / 100;
      subtotal += lineTotal;

      let images: string[] = [];
      try {
        images = JSON.parse(product.images_json || '[]');
      } catch {
        images = [];
      }

      preparedItems.push({
        id: crypto.randomUUID(),
        productId: product.id,
        code: product.code,
        nameEn: product.name_en,
        nameAr: product.name_ar,
        selectedSize: String(rawItem.selectedSize || '60x120'),
        boxesCount,
        coveredSqm,
        unitPrice,
        lineTotal,
        imageUrl: images[0] || '/images/cat-porcelain.jpg',
      });

      const nextStock = Math.round((product.stock_sqm - coveredSqm) * 100) / 100;
      db.prepare(`UPDATE products SET stock_sqm = ? WHERE id = ?`).run(nextStock, product.id);
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const deliveryFee = deliveryMethod === 'showroom_pickup' ? 0 : subtotal >= 15000 ? 0 : 350;
    const total = Math.round((subtotal + deliveryFee) * 100) / 100;

    const orderId = crypto.randomUUID();
    const orderNumber = generateOrderNumber();

    db.prepare(`
      INSERT INTO orders (
        id, order_number, user_id, customer_name, customer_phone, city, address, notes,
        delivery_method, payment_method, payment_status, status, subtotal, delivery_fee, total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
    `).run(
      orderId,
      orderNumber,
      req.user?.id ?? null,
      String(customerName).trim(),
      String(customerPhone).trim(),
      String(city).trim(),
      String(address).trim(),
      String(notes).trim(),
      deliveryMethod,
      paymentMethod,
      paymentMethod === 'online_card' ? 'paid' : 'pending',
      subtotal,
      deliveryFee,
      total
    );

    const insertItemStmt = db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, product_code, product_name_en, product_name_ar,
        selected_size, boxes_count, covered_sqm, unit_price_per_sqm, line_total, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const it of preparedItems) {
      insertItemStmt.run(
        it.id,
        orderId,
        it.productId,
        it.code,
        it.nameEn,
        it.nameAr,
        it.selectedSize,
        it.boxesCount,
        it.coveredSqm,
        it.unitPrice,
        it.lineTotal,
        it.imageUrl
      );
    }

    db.exec('COMMIT');

    const created = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(orderId) as unknown as OrderRow;
    res.status(201).json({ order: hydrateOrder(created) });
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback if not active
    }
    res.status(400).json({ error: (err as Error).message });
  }
});

ordersRouter.get('/track', (req, res) => {
  const { orderNumber, phone } = req.query as Record<string, string>;
  if (!orderNumber) {
    res.status(400).json({ error: 'Order number is required' });
    return;
  }

  const row = db
    .prepare(`SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?) LIMIT 1`)
    .get(orderNumber.trim()) as unknown as OrderRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  // Allow owner, admin, or matching phone suffix
  const isOwner = req.user && row.user_id === req.user.id;
  const isAdmin = req.user?.role === 'admin';
  const cleanPhone = (p: string) => p.replace(/\D/g, '');
  const phoneMatches = phone && cleanPhone(row.customer_phone).endsWith(cleanPhone(phone).slice(-6));

  if (!isOwner && !isAdmin && !phoneMatches) {
    res.status(403).json({ error: 'Phone verification required to track this order' });
    return;
  }

  res.json({ order: hydrateOrder(row) });
});

ordersRouter.get('/my', requireAuth, (req, res) => {
  const rows = db
    .prepare(`SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`)
    .all(req.user!.id) as unknown as OrderRow[];
  res.json({ orders: rows.map(hydrateOrder) });
});

ordersRouter.get('/', requireAdmin, (_req, res) => {
  const rows = db.prepare(`SELECT * FROM orders ORDER BY created_at DESC`).all() as unknown as OrderRow[];
  res.json({ orders: rows.map(hydrateOrder) });
});

ordersRouter.patch('/:id/status', requireAdmin, (req, res) => {
  const id = String(req.params.id);
  const { status } = req.body ?? {};
  const allowed = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) {
    res.status(400).json({ error: 'Invalid order status' });
    return;
  }

  const existing = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id) as unknown as OrderRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  if (existing.status !== 'cancelled' && status === 'cancelled') {
    const items = db.prepare(`SELECT * FROM order_items WHERE order_id = ?`).all(id) as unknown as OrderItemRow[];
    for (const it of items) {
      if (it.product_id) {
        db.prepare(`UPDATE products SET stock_sqm = ROUND(stock_sqm + ?, 2) WHERE id = ?`).run(
          it.covered_sqm,
          it.product_id
        );
      }
    }
  }

  const paymentStatus = status === 'delivered' ? 'paid' : existing.payment_status;
  db.prepare(`UPDATE orders SET status = ?, payment_status = ? WHERE id = ?`).run(status, paymentStatus, id);

  const updated = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(id) as unknown as OrderRow;
  res.json({ order: hydrateOrder(updated) });
});
