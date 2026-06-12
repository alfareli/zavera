// ============================================================
// ZAVERA - Product Controller (SQLite)
// ============================================================
const db = require('../config/db');
const path = require('path');
const fs = require('fs');

// GET semua produk (public - hanya active)
const getAllProducts = (req, res) => {
  try {
    const { category, search } = req.query;
    let query = `SELECT * FROM products WHERE status = 'active'`;
    const params = [];

    if (category && category !== 'all') {
      query += ` AND category = ?`;
      params.push(category);
    }

    if (search) {
      query += ` AND (name LIKE ? OR description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY created_at DESC`;

    const products = db.prepare(query).all(...params);
    res.json({ success: true, count: products.length, data: products });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET satu produk by ID (public)
const getProductById = (req, res) => {
  try {
    const product = db.prepare(`SELECT * FROM products WHERE id = ?`).get(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET semua produk untuk admin (termasuk inactive)
const getAllProductsAdmin = (req, res) => {
  try {
    const products = db.prepare(`SELECT * FROM products ORDER BY created_at DESC`).all();
    res.json({ success: true, count: products.length, data: products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST tambah produk baru (admin)
const createProduct = (req, res) => {
  try {
    const { name, price, description, category, stock, status, badge, subtitle } = req.body;
    const image = req.file ? req.file.filename : '';

    const stmt = db.prepare(`
      INSERT INTO products (name, price, description, category, image, stock, status, badge, subtitle)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      name, parseInt(price), description, category,
      image, parseInt(stock) || 0,
      status || 'active', badge || '', subtitle || ''
    );

    const newProduct = db.prepare(`SELECT * FROM products WHERE id = ?`).get(result.lastInsertRowid);
    res.status(201).json({ success: true, message: 'Produk berhasil ditambahkan', data: newProduct });

  } catch (err) {
    if (req.file) {
      const filePath = path.join(__dirname, '../public/uploads', req.file.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    res.status(400).json({ success: false, message: err.message });
  }
};

// PUT update produk (admin)
const updateProduct = (req, res) => {
  try {
    const product = db.prepare(`SELECT * FROM products WHERE id = ?`).get(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });

    const { name, price, description, category, stock, status, badge, subtitle } = req.body;

    let image = product.image;

    // Jika ada gambar baru, hapus gambar lama
    if (req.file) {
      if (product.image) {
        const oldPath = path.join(__dirname, '../public/uploads', product.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      image = req.file.filename;
    }

    db.prepare(`
      UPDATE products
      SET name = ?, price = ?, description = ?, category = ?, image = ?,
          stock = ?, status = ?, badge = ?, subtitle = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name || product.name,
      parseInt(price) || product.price,
      description || product.description,
      category || product.category,
      image,
      parseInt(stock) ?? product.stock,
      status || product.status,
      badge !== undefined ? badge : product.badge,
      subtitle !== undefined ? subtitle : product.subtitle,
      req.params.id
    );

    const updated = db.prepare(`SELECT * FROM products WHERE id = ?`).get(req.params.id);
    res.json({ success: true, message: 'Produk berhasil diupdate', data: updated });

  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// DELETE hapus produk (admin)
const deleteProduct = (req, res) => {
  try {
    const product = db.prepare(`SELECT * FROM products WHERE id = ?`).get(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });

    // Hapus file gambar jika ada
    if (product.image) {
      const imgPath = path.join(__dirname, '../public/uploads', product.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    db.prepare(`DELETE FROM products WHERE id = ?`).run(req.params.id);
    res.json({ success: true, message: 'Produk berhasil dihapus' });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllProducts, getProductById, getAllProductsAdmin, createProduct, updateProduct, deleteProduct };
