const express = require('express');
const router  = express.Router();
const {
  getAllProducts, getProductById, getAllProductsAdmin,
  createProduct, updateProduct, deleteProduct
} = require('../controllers/productController');
const { requireAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public
router.get('/',            getAllProducts);
router.get('/admin/all',   requireAdmin, getAllProductsAdmin);
router.get('/:id',         getProductById);

// Admin only
router.post('/',           requireAdmin, upload.single('image'), createProduct);
router.put('/:id',         requireAdmin, upload.single('image'), updateProduct);
router.delete('/:id',      requireAdmin, deleteProduct);

module.exports = router;
