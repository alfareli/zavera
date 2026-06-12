// ============================================================
// ZAVERA - SQLite Database Setup
// ============================================================
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, '../database');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(path.join(dbDir, 'zavera.db'));

// Aktifkan WAL mode untuk performa lebih baik
db.pragma('journal_mode = WAL');

// Buat tabel products jika belum ada
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    price       INTEGER NOT NULL,
    description TEXT    NOT NULL,
    category    TEXT    NOT NULL,
    image       TEXT    DEFAULT '',
    stock       INTEGER DEFAULT 0,
    status      TEXT    DEFAULT 'active',
    badge       TEXT    DEFAULT '',
    subtitle    TEXT    DEFAULT '',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Isi data awal jika tabel masih kosong
const count = db.prepare('SELECT COUNT(*) as total FROM products').get();
if (count.total === 0) {
  const insert = db.prepare(`
    INSERT INTO products (name, price, description, category, stock, status, badge, subtitle)
    VALUES (@name, @price, @description, @category, @stock, @status, @badge, @subtitle)
  `);

  const seedData = [
    {
      name: 'Abaya Al-Nour',
      price: 685000,
      description: 'Abaya elegan dengan bordir tangan yang indah. Dipadu dengan aksen emas yang mewah, mencerminkan keanggunan dan kehalusan seni pengrajin tradisional.',
      category: 'Dresses',
      stock: 15,
      status: 'active',
      badge: 'LIMITED EDITION',
      subtitle: 'Bordir Tangan · Navy Gold'
    },
    {
      name: 'Abaya Midnight',
      price: 520000,
      description: 'Abaya premium dari bahan crepe berkualitas tinggi dengan warna hitam pekat yang sleek dan modern. Potongan flowy yang nyaman dan elegan.',
      category: 'Dresses',
      stock: 30,
      status: 'active',
      badge: 'NEW',
      subtitle: 'Crepe Premium · Full Black'
    },
    {
      name: 'Abaya Sage Garden',
      price: 440000,
      description: 'Kesederhanaan elegan dalam warna sage hijau yang menenangkan. Cocok untuk penggunaan sehari-hari dengan sentuhan kasual yang tetap sophisticated.',
      category: 'Dresses',
      stock: 25,
      status: 'active',
      badge: 'SALE',
      subtitle: 'Warna Sage Elegan · Casual'
    },
    {
      name: 'Abaya Zahara Gold',
      price: 795000,
      description: 'Abaya formal dengan aksen benang emas yang subtle namun memukau. Dirancang untuk acara-acara spesial yang membutuhkan penampilan berkesan.',
      category: 'Dresses',
      stock: 10,
      status: 'active',
      badge: 'BEST SELLER',
      subtitle: 'Aksen Gold Thread · Formal'
    }
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });

  insertMany(seedData);
  console.log('✅ Data awal produk berhasil ditambahkan');
}

module.exports = db;
