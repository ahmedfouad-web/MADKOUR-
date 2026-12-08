import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.js';
import {
  clearSessionCookie,
  hashPassword,
  requireAuth,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from '../auth.js';

export const authRouter = Router();

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: 'customer' | 'admin';
  city: string;
  address: string;
}

function serializeUser(row: UserRow) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    city: row.city,
    address: row.address,
  };
}

authRouter.post('/register', (req, res) => {
  const { fullName, email, phone, password, city = '', address = '' } = req.body ?? {};
  if (!fullName || !email || !phone || !password || String(password).length < 6) {
    res.status(400).json({ error: 'Valid fullName, email, phone, and password (min 6 chars) are required' });
    return;
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const id = crypto.randomUUID();
  const passwordHash = hashPassword(String(password));
  db.prepare(
    `INSERT INTO users (id, full_name, email, phone, password_hash, role, city, address)
     VALUES (?, ?, ?, ?, ?, 'customer', ?, ?)`
  ).run(
    id,
    String(fullName).trim(),
    normalizedEmail,
    String(phone).trim(),
    passwordHash,
    String(city).trim(),
    String(address).trim()
  );

  const token = signSessionToken(id, 'customer');
  setSessionCookie(res, token);

  res.status(201).json({
    user: {
      id,
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      role: 'customer',
      city: String(city).trim(),
      address: String(address).trim(),
    },
  });
});

authRouter.post('/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db.prepare(`SELECT * FROM users WHERE email = ?`).get(normalizedEmail) as unknown as UserRow | undefined;
  if (!row || !verifyPassword(String(password), row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = signSessionToken(row.id, row.role);
  setSessionCookie(res, token);
  res.json({ user: serializeUser(row) });
});

authRouter.post('/admin-login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db
    .prepare(`SELECT * FROM users WHERE email = ? AND role = 'admin'`)
    .get(normalizedEmail) as unknown as UserRow | undefined;

  if (!row || !verifyPassword(String(password), row.password_hash)) {
    res.status(401).json({ error: 'Invalid administrator credentials' });
    return;
  }

  const token = signSessionToken(row.id, 'admin');
  setSessionCookie(res, token);
  res.json({ user: serializeUser(row) });
});

authRouter.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

authRouter.get('/me', (req, res) => {
  res.json({ user: req.user ?? null });
});

authRouter.put('/profile', requireAuth, (req, res) => {
  const { fullName, phone, city, address } = req.body ?? {};
  if (!fullName || !phone) {
    res.status(400).json({ error: 'Full name and phone are required' });
    return;
  }
  db.prepare(`UPDATE users SET full_name = ?, phone = ?, city = ?, address = ? WHERE id = ?`).run(
    String(fullName).trim(),
    String(phone).trim(),
    String(city ?? '').trim(),
    String(address ?? '').trim(),
    req.user!.id
  );
  const updated = db.prepare(`SELECT * FROM users WHERE id = ?`).get(req.user!.id) as unknown as UserRow;
  res.json({ user: serializeUser(updated) });
});
