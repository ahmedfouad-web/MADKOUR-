import { Router } from 'express';
import { db } from '../db.js';
import { requireAdmin } from '../auth.js';

export const adminRouter = Router();

adminRouter.get('/overview', requireAdmin, (_req, res) => {
  const salesRow = db
    .prepare(`SELECT COALESCE(SUM(total), 0) AS total_sales, COUNT(*) AS total_orders FROM orders WHERE status != 'cancelled'`)
    .get() as { total_sales: number; total_orders: number };

  const pendingRow = db
    .prepare(`SELECT COUNT(*) AS pending_orders FROM orders WHERE status = 'pending'`)
    .get() as { pending_orders: number };

  const productsRow = db
    .prepare(`SELECT COUNT(*) AS total_products FROM products`)
    .get() as { total_products: number };

  const customersRow = db
    .prepare(`SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'`)
    .get() as { total_customers: number };

  const bestSelling = db
    .prepare(
      `SELECT p.id, p.code, p.name_en, p.name_ar, p.price_per_sqm, p.stock_sqm,
              COALESCE(SUM(oi.covered_sqm), 0) AS sold_sqm,
              COALESCE(SUM(oi.line_total), 0) AS revenue
       FROM products p
       LEFT JOIN order_items oi ON oi.product_id = p.id
       LEFT JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
       GROUP BY p.id
       ORDER BY sold_sqm DESC, p.is_best_seller DESC
       LIMIT 5`
    )
    .all();

  res.json({
    totalSales: salesRow.total_sales,
    totalOrders: salesRow.total_orders,
    pendingOrders: pendingRow.pending_orders,
    totalProducts: productsRow.total_products,
    totalCustomers: customersRow.total_customers,
    bestSellingProducts: bestSelling,
  });
});
