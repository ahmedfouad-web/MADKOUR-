import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.js';
import { requireAdmin } from '../auth.js';

export const contactRouter = Router();

contactRouter.post('/', (req, res) => {
  const { name, phone, email = '', subject = '', message } = req.body ?? {};
  if (!name || !phone || !message) {
    res.status(400).json({ error: 'Name, phone, and message are required' });
    return;
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO contact_messages (id, name, phone, email, subject, message)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, String(name).trim(), String(phone).trim(), String(email).trim(), String(subject).trim(), String(message).trim());

  res.status(201).json({ ok: true, id });
});

contactRouter.get('/', requireAdmin, (_req, res) => {
  const messages = db.prepare(`SELECT * FROM contact_messages ORDER BY created_at DESC`).all();
  res.json({ messages });
});
