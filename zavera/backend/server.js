// ============================================================
// ZAVERA - Server
// ============================================================
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path    = require('path');

const app = express();

// --- Init database (SQLite, auto-create & seed) ---
require('./config/db');

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret:            process.env.SESSION_SECRET || 'zavera_secret',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge:   24 * 60 * 60 * 1000 // 24 jam
  }
}));

// --- Static: serve uploaded product images ---
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// --- Static: serve frontend folder ---
app.use(express.static(path.join(__dirname, '../frontend')));

// --- API Routes ---
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/admin',    require('./routes/adminRoutes'));

// --- SPA fallback: semua route non-API → index.html ---
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/admin.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// --- Start ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('');
  console.log('✨ ================================');
  console.log(`   ZAVERA berjalan di:`);
  console.log(`   http://localhost:${PORT}`);
  console.log(`   Admin: http://localhost:${PORT}/admin`);
  console.log('✨ ================================');
  console.log('');
});
