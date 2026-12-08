import { Router } from 'express';
import { db } from '../db.js';
import { requireAdmin } from '../auth.js';

export const customersRouter = Router();

customersRouter.get('/', requireAdmin, (_req, res) => {
  const customers = db
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.phone, u.city, u.address, u.created_at,
              COUNT(o.id) AS orders_count,
              COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total ELSE 0 END), 0) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    )
    .all() as Array<{
    id: string;
    full_name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
    created_at: string;
    orders_count: number;
    total_spent: number;
  }>;

  res.json({
    customers: customers.map((c) => ({
      id: c.id,
      fullName: c.full_name,
      email: c.email,
      phone: c.phone,
      city: c.city,
      address: c.address,
      createdAt: c.created_at,
      ordersCount: c.orders_count,
      totalSpent: c.total_spent,
    })),
  });
});

customersRouter.get('/:id/orders', requireAdmin, (req, res) => {
  const id = String(req.params.id);
  const orders = db
    .prepare(`SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`)
    .all(id);
  res.json({ orders });
});
