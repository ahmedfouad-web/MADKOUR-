import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { mapProductRow, type ProductRow } from '../mappers.js';

export const wishlistRouter = Router();

wishlistRouter.get('/', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT p.*, c.name_en AS category_name_en, c.name_ar AS category_name_ar
       FROM wishlists w
       JOIN products p ON p.id = w.product_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE w.user_id = ?
       ORDER BY w.created_at DESC`
    )
    .all(req.user!.id) as unknown as ProductRow[];

  res.json({ products: rows.map(mapProductRow) });
});

wishlistRouter.post('/toggle', requireAuth, (req, res) => {
  const { productId } = req.body ?? {};
  if (!productId) {
    res.status(400).json({ error: 'productId is required' });
    return;
  }

  const existing = db
    .prepare(`SELECT 1 FROM wishlists WHERE user_id = ? AND product_id = ?`)
    .get(req.user!.id, productId);

  if (existing) {
    db.prepare(`DELETE FROM wishlists WHERE user_id = ? AND product_id = ?`).run(req.user!.id, productId);
    res.json({ saved: false });
  } else {
    db.prepare(`INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)`).run(req.user!.id, productId);
    res.json({ saved: true });
  }
});
