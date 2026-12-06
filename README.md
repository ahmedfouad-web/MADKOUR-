# MADKOUR | مدكور — Luxury Ceramic & Porcelain Showroom

A full-stack bilingual (Arabic RTL default / English LTR) luxury ceramic, porcelain, and interior finishing e-commerce platform and showroom management system.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React
- **Backend:** Express 5, TypeScript, Node.js (`node:sqlite` SQLite database), HMAC-SHA256 signed `httpOnly` session cookies, `scrypt` password hashing
- **Cloud Migration Ready:** Includes `supabase/schema.sql` mirroring all tables for PostgreSQL / Supabase deployment

## Key Features
- **Brand Identity & Bilingual Experience:** Arabic (`dir="rtl"`) default with instant header switcher to English (`dir="ltr"`), custom architectural SVG monogram, and luxury Warm Ivory / Charcoal Black / Sand Beige / Muted Gold palette.
- **Homepage & Catalog:** Full-screen hero, 7 architectural categories, featured/best-seller/new-arrival/exclusive/special-offer showcases, advanced multi-criteria filtering, grid/list views, and skeleton loading states.
- **Ceramic Quantity Calculator:** Calculates required boxes, total covered m², total pieces, and total price with optional `0%`, `5%`, or `10%` cutting waste allowance.
- **Cart, Checkout & Tracking:** Persistent cart, Cash on Delivery + optional Online Payment config, unique `MDK-YYYYMMDD-XXXX` order numbers, WhatsApp order confirmation, and live order tracking.
- **Customer Experience:** Registration/login, profile management, wishlist, order history, related products, and recently viewed items.
- **Protected Admin Dashboard (`/admin`):** Real-time sales & order overview, product CRUD with multi-image upload, category creation, stock & discount management, order status updates (with automatic stock restoration on cancellation), customer order history, and contact inquiries.

## Running Locally
```bash
npm.cmd install
npm.cmd run dev
```
For production build & start:
```bash
npm.cmd run build
npm.cmd start
```

## Admin Credentials (Server-Side Only)
No admin credentials are stored in frontend code. On first server boot, if `MADKOUR_ADMIN_EMAIL` / `MADKOUR_ADMIN_PASSWORD` environment variables are not set, the backend generates an initial administrator account and writes the credentials to `data/admin-credentials.txt` on the server filesystem.
