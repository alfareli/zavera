const express = require('express');
const router  = express.Router();
const { adminLogin, adminLogout, checkAdmin } = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/authMiddleware');

router.get('/check',   checkAdmin);
router.post('/login',  adminLogin);
router.post('/logout', requireAdmin, adminLogout);

module.exports = router;
