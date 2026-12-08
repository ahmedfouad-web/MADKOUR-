import { Router } from 'express';
import { db } from '../db.js';
import { requireAdmin } from '../auth.js';
import { type CategoryRow, mapCategoryRow } from '../mappers.js';

export const categoriesRouter = Router();

categoriesRouter.get('/', (_req, res) => {
  const rows = db.prepare(`SELECT * FROM categories ORDER BY sort_order ASC`).all() as unknown as CategoryRow[];
  res.json({ categories: rows.map(mapCategoryRow) });
});

categoriesRouter.post('/', requireAdmin, (req, res) => {
  const { nameEn, nameAr, descriptionEn = '', descriptionAr = '', imageUrl = '/images/cat-porcelain.jpg', sortOrder = 99 } = req.body ?? {};
  if (!nameEn || !nameAr) {
    res.status(400).json({ error: 'Category English and Arabic names are required' });
    return;
  }
  const slug = String(nameEn)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = slug;

  const existing = db.prepare(`SELECT id FROM categories WHERE id = ? OR slug = ?`).get(id, slug);
  if (existing) {
    res.status(409).json({ error: 'Category already exists' });
    return;
  }

  db.prepare(
    `INSERT INTO categories (id, slug, name_en, name_ar, description_en, description_ar, image_url, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, slug, String(nameEn).trim(), String(nameAr).trim(), String(descriptionEn).trim(), String(descriptionAr).trim(), String(imageUrl).trim(), Number(sortOrder));

  const created = db.prepare(`SELECT * FROM categories WHERE id = ?`).get(id) as unknown as CategoryRow;
  res.status(201).json({ category: mapCategoryRow(created) });
});

categoriesRouter.put('/:id', requireAdmin, (req, res) => {
  const id = String(req.params.id);
  const existing = db.prepare(`SELECT * FROM categories WHERE id = ?`).get(id) as unknown as CategoryRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Category not found' });
    return;
  }
  const { nameEn, nameAr, descriptionEn, descriptionAr, imageUrl, sortOrder } = req.body ?? {};
  db.prepare(
    `UPDATE categories SET name_en = ?, name_ar = ?, description_en = ?, description_ar = ?, image_url = ?, sort_order = ? WHERE id = ?`
  ).run(
    nameEn ?? existing.name_en,
    nameAr ?? existing.name_ar,
    descriptionEn ?? existing.description_en,
    descriptionAr ?? existing.description_ar,
    imageUrl ?? existing.image_url,
    sortOrder ?? existing.sort_order,
    id
  );
  const updated = db.prepare(`SELECT * FROM categories WHERE id = ?`).get(id) as unknown as CategoryRow;
  res.json({ category: mapCategoryRow(updated) });
});
