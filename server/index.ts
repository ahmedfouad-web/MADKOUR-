import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import { initDatabase, db } from './db.js';
import { SESSION_COOKIE_NAME, type SessionUser, verifySessionToken } from './auth.js';
import { authRouter } from './routes/auth.js';
import { categoriesRouter } from './routes/categories.js';
import { productsRouter } from './routes/products.js';
import { ordersRouter } from './routes/orders.js';
import { wishlistRouter } from './routes/wishlist.js';
import { customersRouter } from './routes/customers.js';
import { contactRouter } from './routes/contact.js';
import { adminRouter } from './routes/admin.js';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '15mb' }));
app.use(cookieParser());

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

// Attach authenticated user if session cookie is valid
app.use((req, _res, next) => {
  req.user = null;
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (token) {
    const payload = verifySessionToken(token);
    if (payload) {
      const row = db
        .prepare(`SELECT id, email, full_name, phone, role, city, address FROM users WHERE id = ?`)
        .get(payload.sub) as
        | {
            id: string;
            email: string;
            full_name: string;
            phone: string;
            role: 'customer' | 'admin';
            city: string;
            address: string;
          }
        | undefined;
      if (row) {
        const user: SessionUser = {
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          phone: row.phone,
          role: row.role,
          city: row.city,
          address: row.address,
        };
        req.user = user;
      }
    }
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, brand: 'MADKOUR | مدكور' });
});

app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/customers', customersRouter);
app.use('/api/contact', contactRouter);
app.use('/api/admin', adminRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Serve built frontend in production
const DIST_DIR = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile('index.html', { root: DIST_DIR });
  });
}

app.listen(PORT, () => {
  console.log(`MADKOUR server listening on http://localhost:${PORT}`);
});
