import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from './auth.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'madkour.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
      city TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      description_en TEXT NOT NULL DEFAULT '',
      description_ar TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      description_en TEXT NOT NULL,
      description_ar TEXT NOT NULL,
      category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      price_per_sqm REAL NOT NULL,
      discount_percent REAL NOT NULL DEFAULT 0,
      sizes_json TEXT NOT NULL DEFAULT '[]',
      color_en TEXT NOT NULL,
      color_ar TEXT NOT NULL,
      finish TEXT NOT NULL CHECK (finish IN ('Glossy', 'Matte')),
      box_coverage_sqm REAL NOT NULL,
      pieces_per_box INTEGER NOT NULL,
      stock_sqm REAL NOT NULL DEFAULT 0,
      images_json TEXT NOT NULL DEFAULT '[]',
      collection_tag TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_exclusive INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT UNIQUE NOT NULL,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      delivery_method TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')),
      subtotal REAL NOT NULL,
      delivery_fee REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
      product_code TEXT NOT NULL,
      product_name_en TEXT NOT NULL,
      product_name_ar TEXT NOT NULL,
      selected_size TEXT NOT NULL,
      boxes_count INTEGER NOT NULL,
      covered_sqm REAL NOT NULL,
      unit_price_per_sqm REAL NOT NULL,
      line_total REAL NOT NULL,
      image_url TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wishlists (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialAdmin();
  seedCategories();
  seedDemoProducts();
}

function seedInitialAdmin(): void {
  const existingAdmin = db.prepare(`SELECT id FROM users WHERE role = 'admin' LIMIT 1`).get();
  if (existingAdmin) return;

  const adminEmail = process.env.MADKOUR_ADMIN_EMAIL || 'admin@madkour.local';
  const adminPassword =
    process.env.MADKOUR_ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url');

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO users (id, full_name, email, phone, password_hash, role, city, address)
     VALUES (?, ?, ?, ?, ?, 'admin', ?, ?)`
  ).run(
    id,
    'MADKOUR Administrator',
    adminEmail.toLowerCase(),
    '+201000000000',
    hashPassword(adminPassword),
    'Cairo',
    'MADKOUR Flagship Showroom'
  );

  // Store initial credentials strictly on the server filesystem (never in frontend bundle)
  const credPath = path.join(DATA_DIR, 'admin-credentials.txt');
  if (!fs.existsSync(credPath)) {
    fs.writeFileSync(
      credPath,
      `MADKOUR Admin Initial Credentials (Server-side only — change after first login)\nEmail: ${adminEmail}\nPassword: ${adminPassword}\n`,
      { mode: 0o600 }
    );
  }
}

function seedCategories(): void {
  const countRow = db.prepare(`SELECT COUNT(*) as cnt FROM categories`).get() as { cnt: number };
  if (countRow.cnt > 0) return;

  const categories = [
    {
      id: 'floor-ceramic',
      slug: 'floor-ceramic',
      name_en: 'Floor Ceramic',
      name_ar: 'سيراميك أرضيات',
      description_en: 'Refined architectural floor tiles engineered for enduring residential and commercial elegance.',
      description_ar: 'بلاط أرضيات معماري فاخر مصمم ليدوم ويمنح المساحات السكنية والتجارية أناقة راقية.',
      image_url: '/images/cat-floor-ceramic.jpg',
      sort_order: 1,
    },
    {
      id: 'wall-ceramic',
      slug: 'wall-ceramic',
      name_en: 'Wall Ceramic',
      name_ar: 'سيراميك حوائط',
      description_en: 'Sculptural textures, fluted reliefs, and serene matte glazes for expressive vertical surfaces.',
      description_ar: 'خامات بارزة وملمس معماري هادئ وتشطيبات مطفية تمنح الجدران حضوراً استثنائياً.',
      image_url: '/images/cat-wall-ceramic.jpg',
      sort_order: 2,
    },
    {
      id: 'porcelain',
      slug: 'porcelain',
      name_en: 'Porcelain',
      name_ar: 'بورسلين',
      description_en: 'Large-format rectified porcelain slabs with minimal joints and superior technical density.',
      description_ar: 'ألواح بورسلين مقطوعة بالليزر بمقاسات كبيرة وفواصل دقيقة وكثافة عالية.',
      image_url: '/images/cat-porcelain.jpg',
      sort_order: 3,
    },
    {
      id: 'marble-designs',
      slug: 'marble-designs',
      name_en: 'Marble Designs',
      name_ar: 'تصاميم رخامية',
      description_en: 'Bookmatched Calacatta, Travertine, and Nero Marquina surfaces with hyper-realistic mineral veining.',
      description_ar: 'تصاميم رخامية طبيعية المظهر من الكالاكاتا والترافرتين والماركينا بعروق دقيقة فاخرة.',
      image_url: '/images/cat-marble.jpg',
      sort_order: 4,
    },
    {
      id: 'bathroom-tiles',
      slug: 'bathroom-tiles',
      name_en: 'Bathroom Tiles',
      name_ar: 'بلاط حمامات',
      description_en: 'Moisture-resistant spa surfaces combining tactile stone finishes with effortless hygiene.',
      description_ar: 'أسطح مقاومة للرطوبة بتصميمات سبا هادئة تجمع بين ملمس الحجر الطبيعي وسهولة التنظيف.',
      image_url: '/images/cat-bathroom.svg',
      sort_order: 5,
    },
    {
      id: 'kitchen-tiles',
      slug: 'kitchen-tiles',
      name_en: 'Kitchen Tiles',
      name_ar: 'بلاط مطابخ',
      description_en: 'Stain-proof slabs and artisanal backsplashes crafted for modern culinary architecture.',
      description_ar: 'ألواح مقاومة للبقع والحرارة وتصميمات جدارية راقية للمطابخ العصرية.',
      image_url: '/images/cat-kitchen.svg',
      sort_order: 6,
    },
    {
      id: 'outdoor-tiles',
      slug: 'outdoor-tiles',
      name_en: 'Outdoor Tiles',
      name_ar: 'بلاط خارجي',
      description_en: 'Anti-slip R11 architectural pavers built to withstand sun, rain, and poolside terraces.',
      description_ar: 'بلاط خارجي مقاوم للانزلاق (R11) يتحمل العوامل الجوية للحدائق والتراسات وحمامات السباحة.',
      image_url: '/images/cat-outdoor.jpg',
      sort_order: 7,
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO categories (id, slug, name_en, name_ar, description_en, description_ar, image_url, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of categories) {
    stmt.run(c.id, c.slug, c.name_en, c.name_ar, c.description_en, c.description_ar, c.image_url, c.sort_order);
  }
}

function seedDemoProducts(): void {
  const countRow = db.prepare(`SELECT COUNT(*) as cnt FROM products`).get() as { cnt: number };
  if (countRow.cnt > 0) return;

  const products = [
    {
      code: 'MDK-MRC-101',
      slug: 'calacatta-aurelia-ivory-slab',
      name_en: 'Calacatta Aurelia Ivory Slab',
      name_ar: 'كالاكاتا أوريليا عاجي',
      description_en:
        'Demonstration catalog item: Large-format Italian-inspired Calacatta porcelain slab in Warm Ivory with delicate muted gold veining. Ideal for grand foyers, living spaces, and signature walls.',
      description_ar:
        'منتج تجريبي للعرض: لوح بورسلين بمقاس كبير مستوحى من رخام كالاكاتا بلون عاجي دافئ وعروق ذهبية هادئة. مثالي للصالات الرئيسية والمداخل الفاخرة.',
      category_id: 'marble-designs',
      price_per_sqm: 1450,
      discount_percent: 10,
      sizes_json: JSON.stringify(['120x120', '60x120', '80x160']),
      color_en: 'Warm Ivory & Gold',
      color_ar: 'عاجي دافئ وذهبي',
      finish: 'Glossy',
      box_coverage_sqm: 1.44,
      pieces_per_box: 2,
      stock_sqm: 480,
      images_json: JSON.stringify(['/images/cat-marble.jpg', '/images/hero-interior.jpg']),
      collection_tag: 'Aurelia Signature',
      is_featured: 1,
      is_best_seller: 1,
      is_new_arrival: 0,
      is_exclusive: 1,
    },
    {
      code: 'MDK-PRC-204',
      slug: 'travertino-navona-sand-porcelain',
      name_en: 'Travertino Navona Sand',
      name_ar: 'ترافرتينو نافونا رملي',
      description_en:
        'Demonstration catalog item: Rectified honed-matte porcelain inspired by Roman vein-cut travertine in refined sand beige. Seamless architectural continuity.',
      description_ar:
        'منتج تجريبي للعرض: بورسلين مقطوع بالليزر بملمس مطفي ناعم مستوحى من حجر الترافرتين الروماني بلون بيج رملي أنيق.',
      category_id: 'porcelain',
      price_per_sqm: 1180,
      discount_percent: 0,
      sizes_json: JSON.stringify(['60x120', '90x90', '120x120']),
      color_en: 'Sand Beige',
      color_ar: 'بيج رملي',
      finish: 'Matte',
      box_coverage_sqm: 1.44,
      pieces_per_box: 2,
      stock_sqm: 620,
      images_json: JSON.stringify(['/images/prod-travertine.svg', '/images/cat-porcelain.jpg']),
      collection_tag: 'Roma Pietra',
      is_featured: 1,
      is_best_seller: 1,
      is_new_arrival: 1,
      is_exclusive: 1,
    },
    {
      code: 'MDK-MRC-108',
      slug: 'nero-marquina-atelier-slab',
      name_en: 'Nero Marquina Atelier',
      name_ar: 'نيرو ماركينا أتيليه',
      description_en:
        'Demonstration catalog item: Deep charcoal-black marble-effect porcelain punctuated by fine ivory and warm gold mineral veins. Dramatic luxury for feature walls and kitchens.',
      description_ar:
        'منتج تجريبي للعرض: بورسلين رخامي أسود فحمي عميق تتخلله عروق عاجية وذهبية دقيقة، يمنح الجدران والمطابخ فخامة لافتة.',
      category_id: 'marble-designs',
      price_per_sqm: 1580,
      discount_percent: 15,
      sizes_json: JSON.stringify(['60x120', '120x240']),
      color_en: 'Charcoal Black',
      color_ar: 'أسود فحمي',
      finish: 'Glossy',
      box_coverage_sqm: 1.44,
      pieces_per_box: 2,
      stock_sqm: 290,
      images_json: JSON.stringify(['/images/prod-nero-slab.svg', '/images/cat-kitchen.svg']),
      collection_tag: 'Noir Atelier',
      is_featured: 1,
      is_best_seller: 0,
      is_new_arrival: 1,
      is_exclusive: 1,
    },
    {
      code: 'MDK-FLR-302',
      slug: 'pietra-dune-floor-ceramic',
      name_en: 'Pietra Dune Floor Ceramic',
      name_ar: 'بيترا ديون للأرضيات',
      description_en:
        'Demonstration catalog item: High-resistance floor ceramic with soft desert limestone grain, warm neutral undertones, and precision rectified edges.',
      description_ar:
        'منتج تجريبي للعرض: سيراميك أرضيات عالي التحمل بملمس الحجر الجيري الناعم ودرجات بيج دافئة وحواف دقيقة.',
      category_id: 'floor-ceramic',
      price_per_sqm: 560,
      discount_percent: 0,
      sizes_json: JSON.stringify(['60x60', '80x80']),
      color_en: 'Warm Sand',
      color_ar: 'رملي دافئ',
      finish: 'Matte',
      box_coverage_sqm: 1.44,
      pieces_per_box: 4,
      stock_sqm: 940,
      images_json: JSON.stringify(['/images/cat-floor-ceramic.jpg', '/images/prod-travertine.svg']),
      collection_tag: 'Essential Stone',
      is_featured: 1,
      is_best_seller: 1,
      is_new_arrival: 0,
      is_exclusive: 0,
    },
    {
      code: 'MDK-WLL-401',
      slug: 'cannele-ivory-fluted-wall',
      name_en: 'Cannelé Ivory Fluted Wall',
      name_ar: 'كانيليه عاجي مضلع للحوائط',
      description_en:
        'Demonstration catalog item: Architectural three-dimensional fluted ceramic wall tile in silky matte ivory, creating rhythmic light and shadow play.',
      description_ar:
        'منتج تجريبي للعرض: سيراميك حوائط ثلاثي الأبعاد بتصميم مضلع باللون العاجي المطفي، يخلق تفاعلاً معمارياً راقياً مع الإضاءة.',
      category_id: 'wall-ceramic',
      price_per_sqm: 690,
      discount_percent: 0,
      sizes_json: JSON.stringify(['30x90', '40x120']),
      color_en: 'Warm Ivory',
      color_ar: 'عاجي دافئ',
      finish: 'Matte',
      box_coverage_sqm: 1.08,
      pieces_per_box: 4,
      stock_sqm: 380,
      images_json: JSON.stringify(['/images/cat-wall-ceramic.jpg', '/images/about-showroom.jpg']),
      collection_tag: 'Relief Studio',
      is_featured: 1,
      is_best_seller: 0,
      is_new_arrival: 1,
      is_exclusive: 1,
    },
    {
      code: 'MDK-BTH-501',
      slug: 'lumina-spa-bathroom-ensemble',
      name_en: 'Lumina Spa Marble Tile',
      name_ar: 'لومينا سبا للحمامات',
      description_en:
        'Demonstration catalog item: Water-impervious ceramic and porcelain pairing crafted for serene sanctuary bathrooms, featuring soft bookmatched ivory veining.',
      description_ar:
        'منتج تجريبي للعرض: تشكيلة مقاومة للماء مصممة لحمامات السبا الفاخرة بعروق رخامية هادئة ومظهر متناغم.',
      category_id: 'bathroom-tiles',
      price_per_sqm: 840,
      discount_percent: 12,
      sizes_json: JSON.stringify(['60x120', '30x60']),
      color_en: 'Alabaster White',
      color_ar: 'أبيض مرمرى',
      finish: 'Glossy',
      box_coverage_sqm: 1.44,
      pieces_per_box: 2,
      stock_sqm: 510,
      images_json: JSON.stringify(['/images/cat-bathroom.svg', '/images/cat-marble.jpg']),
      collection_tag: 'Sanctuary Spa',
      is_featured: 1,
      is_best_seller: 1,
      is_new_arrival: 0,
      is_exclusive: 0,
    },
    {
      code: 'MDK-KIT-601',
      slug: 'atelier-basalt-kitchen-slab',
      name_en: 'Atelier Basalt Kitchen Slab',
      name_ar: 'أتيليه بازلت للمطابخ',
      description_en:
        'Demonstration catalog item: Non-porous heat-and-stain resistant kitchen porcelain designed for waterfall islands, seamless backsplashes, and high-traffic floors.',
      description_ar:
        'منتج تجريبي للعرض: بورسلين مطابخ غير مسامي مقاوم للحرارة والبقع، مثالي للجزر الوسطية والجدران والأرضيات.',
      category_id: 'kitchen-tiles',
      price_per_sqm: 1290,
      discount_percent: 0,
      sizes_json: JSON.stringify(['60x120', '120x120']),
      color_en: 'Basalt Charcoal',
      color_ar: 'فحمي بازلتي',
      finish: 'Matte',
      box_coverage_sqm: 1.44,
      pieces_per_box: 2,
      stock_sqm: 410,
      images_json: JSON.stringify(['/images/cat-kitchen.svg', '/images/prod-nero-slab.svg']),
      collection_tag: 'Culinary Pro',
      is_featured: 0,
      is_best_seller: 1,
      is_new_arrival: 1,
      is_exclusive: 0,
    },
    {
      code: 'MDK-OUT-701',
      slug: 'solstice-r11-outdoor-paver',
      name_en: 'Solstice R11 Outdoor Paver',
      name_ar: 'سولستيس خارجي مضاد للانزلاق',
      description_en:
        'Demonstration catalog item: Heavy-duty slip-resistant outdoor porcelain paver engineered for villa terraces, courtyards, and poolside walkways.',
      description_ar:
        'منتج تجريبي للعرض: بورسلين خارجي عالي المتانة مقاوم للانزلاق بمعامل أمان R11 للتراسات والحدائق ومحيط المسابح.',
      category_id: 'outdoor-tiles',
      price_per_sqm: 920,
      discount_percent: 8,
      sizes_json: JSON.stringify(['60x60', '60x90']),
      color_en: 'Desert Limestone',
      color_ar: 'حجري صحراوي',
      finish: 'Matte',
      box_coverage_sqm: 1.08,
      pieces_per_box: 3,
      stock_sqm: 730,
      images_json: JSON.stringify(['/images/cat-outdoor.jpg', '/images/prod-travertine.svg']),
      collection_tag: 'Villa Exterior',
      is_featured: 1,
      is_best_seller: 0,
      is_new_arrival: 1,
      is_exclusive: 0,
    },
    {
      code: 'MDK-PRC-209',
      slug: 'veneto-greige-monolith',
      name_en: 'Veneto Greige Monolith',
      name_ar: 'فينيتو جريج مونوليث',
      description_en:
        'Demonstration catalog item: Contemporary architectural greige porcelain slab delivering quiet luxury across expansive open-plan interiors.',
      description_ar:
        'منتج تجريبي للعرض: لوح بورسلين عصري بلون جريج متوازن يمنح المساحات المفتوحة فخامة هادئة ومتصلة.',
      category_id: 'porcelain',
      price_per_sqm: 1120,
      discount_percent: 0,
      sizes_json: JSON.stringify(['80x80', '60x120', '120x120']),
      color_en: 'Warm Greige',
      color_ar: 'جريج دافئ',
      finish: 'Matte',
      box_coverage_sqm: 1.28,
      pieces_per_box: 2,
      stock_sqm: 560,
      images_json: JSON.stringify(['/images/cat-porcelain.jpg', '/images/hero-interior.jpg']),
      collection_tag: 'Milano Mono',
      is_featured: 0,
      is_best_seller: 1,
      is_new_arrival: 0,
      is_exclusive: 1,
    },
    {
      code: 'MDK-FLR-310',
      slug: 'sienna-ivory-terrazzo-floor',
      name_en: 'Sienna Ivory Terrazzo',
      name_ar: 'سيينا تيرازو عاجي',
      description_en:
        'Demonstration catalog item: Micro-chip architectural terrazzo ceramic blending warm ivory cement base with sand and bronze mineral aggregates.',
      description_ar:
        'منتج تجريبي للعرض: سيراميك تيرازو معماري يجمع بين الأساس العاجي الدافئ وحبيبات معدنية برونزية ورملية.',
      category_id: 'floor-ceramic',
      price_per_sqm: 640,
      discount_percent: 10,
      sizes_json: JSON.stringify(['60x60', '80x80']),
      color_en: 'Ivory Terrazzo',
      color_ar: 'تيرازو عاجي',
      finish: 'Matte',
      box_coverage_sqm: 1.44,
      pieces_per_box: 4,
      stock_sqm: 450,
      images_json: JSON.stringify(['/images/prod-travertine.svg', '/images/cat-floor-ceramic.jpg']),
      collection_tag: 'Atelier Terrazzo',
      is_featured: 0,
      is_best_seller: 0,
      is_new_arrival: 1,
      is_exclusive: 0,
    },
    {
      code: 'MDK-WLL-408',
      slug: 'pearl-satin-glazed-wall',
      name_en: 'Pearl Satin Glazed Wall',
      name_ar: 'بيرل ساتان للحوائط',
      description_en:
        'Demonstration catalog item: Luminous satin-gloss ceramic wall tile reflecting soft ambient light for refined bathrooms and hospitality suites.',
      description_ar:
        'منتج تجريبي للعرض: بلاط حوائط بلمعة ساتان ناعمة يعكس الإضاءة برقة، مثالي للحمامات والأجنحة الفندقية.',
      category_id: 'wall-ceramic',
      price_per_sqm: 520,
      discount_percent: 5,
      sizes_json: JSON.stringify(['30x90', '30x60']),
      color_en: 'Pearl Ivory',
      color_ar: 'عاجي لؤلؤي',
      finish: 'Glossy',
      box_coverage_sqm: 1.35,
      pieces_per_box: 5,
      stock_sqm: 820,
      images_json: JSON.stringify(['/images/cat-wall-ceramic.jpg', '/images/cat-bathroom.svg']),
      collection_tag: 'Lumina Wall',
      is_featured: 0,
      is_best_seller: 0,
      is_new_arrival: 0,
      is_exclusive: 0,
    },
    {
      code: 'MDK-BTH-512',
      slug: 'onyx-champagne-suite-tile',
      name_en: 'Onyx Champagne Suite',
      name_ar: 'أونيكس شامبين للأجنحة',
      description_en:
        'Demonstration catalog item: Translucent-depth onyx porcelain in warm champagne and muted gold tones for statement master bathrooms.',
      description_ar:
        'منتج تجريبي للعرض: بورسلين بمظهر الأونيكس الفاخر بدرجات الشامبين والذهبي الهادئ للحمامات الرئيسية المميزة.',
      category_id: 'bathroom-tiles',
      price_per_sqm: 1650,
      discount_percent: 0,
      sizes_json: JSON.stringify(['60x120', '120x120']),
      color_en: 'Champagne Gold',
      color_ar: 'شامبين ذهبي',
      finish: 'Glossy',
      box_coverage_sqm: 1.44,
      pieces_per_box: 2,
      stock_sqm: 210,
      images_json: JSON.stringify(['/images/cat-bathroom.svg', '/images/hero-interior.jpg']),
      collection_tag: 'Onyx Privé',
      is_featured: 1,
      is_best_seller: 0,
      is_new_arrival: 1,
      is_exclusive: 1,
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO products (
      id, code, slug, name_en, name_ar, description_en, description_ar, category_id,
      price_per_sqm, discount_percent, sizes_json, color_en, color_ar, finish,
      box_coverage_sqm, pieces_per_box, stock_sqm, images_json, collection_tag,
      is_featured, is_best_seller, is_new_arrival, is_exclusive, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  for (const p of products) {
    stmt.run(
      crypto.randomUUID(),
      p.code,
      p.slug,
      p.name_en,
      p.name_ar,
      p.description_en,
      p.description_ar,
      p.category_id,
      p.price_per_sqm,
      p.discount_percent,
      p.sizes_json,
      p.color_en,
      p.color_ar,
      p.finish,
      p.box_coverage_sqm,
      p.pieces_per_box,
      p.stock_sqm,
      p.images_json,
      p.collection_tag,
      p.is_featured,
      p.is_best_seller,
      p.is_new_arrival,
      p.is_exclusive
    );
  }
}
