// ============================================================
// ZAVERA - Admin Controller
// ============================================================

const adminLogin = (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ success: false, message: 'Password wajib diisi' });

  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: 'Password salah. Coba lagi.' });
  }

  req.session.isAdmin = true;
  res.json({ success: true, message: 'Login berhasil' });
};

const adminLogout = (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: 'Logout berhasil' });
  });
};

const checkAdmin = (req, res) => {
  res.json({ success: true, isAdmin: !!(req.session && req.session.isAdmin) });
};

module.exports = { adminLogin, adminLogout, checkAdmin };
