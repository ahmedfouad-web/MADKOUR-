import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { db } from '../db.js';
import { requireAdmin } from '../auth.js';
import { mapProductRow, type ProductRow } from '../mappers.js';

export const productsRouter = Router();

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const BASE_SELECT = `
  SELECT p.*, c.name_en AS category_name_en, c.name_ar AS category_name_ar
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
`;

productsRouter.get('/', (req, res) => {
  const {
    q = '',
    category = '',
    size = '',
    color = '',
    finish = '',
    minPrice = '',
    maxPrice = '',
    sort = 'newest',
    featured = '',
    bestSeller = '',
    newArrival = '',
    exclusive = '',
    onOffer = '',
  } = req.query as Record<string, string>;

  const rows = db.prepare(`${BASE_SELECT} ORDER BY p.created_at DESC`).all() as unknown as ProductRow[];
  let items = rows.map(mapProductRow);

  if (q.trim()) {
    const term = q.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(term) ||
        p.nameAr.toLowerCase().includes(term) ||
        p.code.toLowerCase().includes(term) ||
        p.collectionTag.toLowerCase().includes(term) ||
        p.colorEn.toLowerCase().includes(term) ||
        p.colorAr.toLowerCase().includes(term)
    );
  }

  if (category) {
    items = items.filter((p) => p.categoryId === category);
  }
  if (size) {
    items = items.filter((p) => p.sizes.includes(size));
  }
  if (color) {
    const c = color.toLowerCase();
    items = items.filter((p) => p.colorEn.toLowerCase().includes(c) || p.colorAr.toLowerCase().includes(c));
  }
  if (finish === 'Glossy' || finish === 'Matte') {
    items = items.filter((p) => p.finish === finish);
  }
  if (minPrice) {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) items = items.filter((p) => p.effectivePricePerSqm >= min);
  }
  if (maxPrice) {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) items = items.filter((p) => p.effectivePricePerSqm <= max);
  }
  if (featured === 'true') items = items.filter((p) => p.isFeatured);
  if (bestSeller === 'true') items = items.filter((p) => p.isBestSeller);
  if (newArrival === 'true') items = items.filter((p) => p.isNewArrival);
  if (exclusive === 'true') items = items.filter((p) => p.isExclusive);
  if (onOffer === 'true') items = items.filter((p) => p.discountPercent > 0);

  if (sort === 'price_asc') {
    items.sort((a, b) => a.effectivePricePerSqm - b.effectivePricePerSqm);
  } else if (sort === 'price_desc') {
    items.sort((a, b) => b.effectivePricePerSqm - a.effectivePricePerSqm);
  } else {
    items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  res.json({ products: items });
});

productsRouter.get('/:slugOrId', (req, res) => {
  const slugOrId = String(req.params.slugOrId);
  const row = db
    .prepare(`${BASE_SELECT} WHERE p.slug = ? OR p.id = ? LIMIT 1`)
    .get(slugOrId, slugOrId) as unknown as ProductRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const product = mapProductRow(row);
  const relatedRows = db
    .prepare(`${BASE_SELECT} WHERE p.category_id = ? AND p.id != ? LIMIT 4`)
    .all(row.category_id, row.id) as unknown as ProductRow[];

  res.json({
    product,
    related: relatedRows.map(mapProductRow),
  });
});

productsRouter.post('/upload-image', requireAdmin, (req, res) => {
  const { filename, dataUrl } = req.body ?? {};
  if (!dataUrl || typeof dataUrl !== 'string') {
    res.status(400).json({ error: 'Image dataUrl is required' });
    return;
  }
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
  if (!match) {
    res.status(400).json({ error: 'Unsupported image format. Use PNG, JPG, or WEBP.' });
    return;
  }

  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 8 * 1024 * 1024) {
    res.status(400).json({ error: 'Image exceeds 8MB limit' });
    return;
  }

  const safeBase = String(filename || 'tile')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 40);
  const outName = `${Date.now()}-${safeBase}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, outName), buffer);
  res.status(201).json({ url: `/uploads/${outName}` });
});

productsRouter.post('/', requireAdmin, (req, res) => {
  const body = req.body ?? {};
  const required = ['code', 'nameEn', 'nameAr', 'categoryId', 'pricePerSqm', 'boxCoverageSqm', 'piecesPerBox'];
  for (const field of required) {
    if (body[field] === undefined || body[field] === '') {
      res.status(400).json({ error: `Missing required field: ${field}` });
      return;
    }
  }

  const id = crypto.randomUUID();
  const slug =
    String(body.slug || body.nameEn)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    crypto.randomBytes(2).toString('hex');

  try {
    db.prepare(`
      INSERT INTO products (
        id, code, slug, name_en, name_ar, description_en, description_ar, category_id,
        price_per_sqm, discount_percent, sizes_json, color_en, color_ar, finish,
        box_coverage_sqm, pieces_per_box, stock_sqm, images_json, collection_tag,
        is_featured, is_best_seller, is_new_arrival, is_exclusive, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      String(body.code).trim().toUpperCase(),
      slug,
      String(body.nameEn).trim(),
      String(body.nameAr).trim(),
      String(body.descriptionEn ?? '').trim(),
      String(body.descriptionAr ?? '').trim(),
      String(body.categoryId),
      Number(body.pricePerSqm),
      Number(body.discountPercent ?? 0),
      JSON.stringify(Array.isArray(body.sizes) ? body.sizes : ['60x120']),
      String(body.colorEn ?? 'Warm Ivory').trim(),
      String(body.colorAr ?? 'عاجي دافئ').trim(),
      body.finish === 'Glossy' ? 'Glossy' : 'Matte',
      Number(body.boxCoverageSqm),
      Number(body.piecesPerBox),
      Number(body.stockSqm ?? 0),
      JSON.stringify(Array.isArray(body.images) && body.images.length > 0 ? body.images : ['/images/cat-porcelain.jpg']),
      String(body.collectionTag ?? '').trim(),
      body.isFeatured ? 1 : 0,
      body.isBestSeller ? 1 : 0,
      body.isNewArrival ? 1 : 0,
      body.isExclusive ? 1 : 0,
      body.isDemo ? 1 : 0
    );

    const created = db.prepare(`${BASE_SELECT} WHERE p.id = ?`).get(id) as unknown as ProductRow;
    res.status(201).json({ product: mapProductRow(created) });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

productsRouter.put('/:id', requireAdmin, (req, res) => {
  const id = String(req.params.id);
  const existing = db.prepare(`SELECT * FROM products WHERE id = ?`).get(id) as unknown as ProductRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const b = req.body ?? {};
  try {
    db.prepare(`
      UPDATE products SET
        code = ?, name_en = ?, name_ar = ?, description_en = ?, description_ar = ?,
        category_id = ?, price_per_sqm = ?, discount_percent = ?, sizes_json = ?,
        color_en = ?, color_ar = ?, finish = ?, box_coverage_sqm = ?, pieces_per_box = ?,
        stock_sqm = ?, images_json = ?, collection_tag = ?,
        is_featured = ?, is_best_seller = ?, is_new_arrival = ?, is_exclusive = ?, is_demo = ?
      WHERE id = ?
    `).run(
      b.code !== undefined ? String(b.code).trim().toUpperCase() : existing.code,
      b.nameEn ?? existing.name_en,
      b.nameAr ?? existing.name_ar,
      b.descriptionEn ?? existing.description_en,
      b.descriptionAr ?? existing.description_ar,
      b.categoryId ?? existing.category_id,
      b.pricePerSqm !== undefined ? Number(b.pricePerSqm) : existing.price_per_sqm,
      b.discountPercent !== undefined ? Number(b.discountPercent) : existing.discount_percent,
      b.sizes !== undefined ? JSON.stringify(b.sizes) : existing.sizes_json,
      b.colorEn ?? existing.color_en,
      b.colorAr ?? existing.color_ar,
      b.finish === 'Glossy' || b.finish === 'Matte' ? b.finish : existing.finish,
      b.boxCoverageSqm !== undefined ? Number(b.boxCoverageSqm) : existing.box_coverage_sqm,
      b.piecesPerBox !== undefined ? Number(b.piecesPerBox) : existing.pieces_per_box,
      b.stockSqm !== undefined ? Number(b.stockSqm) : existing.stock_sqm,
      b.images !== undefined ? JSON.stringify(b.images) : existing.images_json,
      b.collectionTag ?? existing.collection_tag,
      b.isFeatured !== undefined ? (b.isFeatured ? 1 : 0) : existing.is_featured,
      b.isBestSeller !== undefined ? (b.isBestSeller ? 1 : 0) : existing.is_best_seller,
      b.isNewArrival !== undefined ? (b.isNewArrival ? 1 : 0) : existing.is_new_arrival,
      b.isExclusive !== undefined ? (b.isExclusive ? 1 : 0) : existing.is_exclusive,
      b.isDemo !== undefined ? (b.isDemo ? 1 : 0) : existing.is_demo,
      id
    );

    const updated = db.prepare(`${BASE_SELECT} WHERE p.id = ?`).get(id) as unknown as ProductRow;
    res.json({ product: mapProductRow(updated) });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

productsRouter.delete('/:id', requireAdmin, (req, res) => {
  const id = String(req.params.id);
  const info = db.prepare(`DELETE FROM products WHERE id = ?`).run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.json({ ok: true });
});
