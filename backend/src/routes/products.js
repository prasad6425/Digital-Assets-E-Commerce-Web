const express = require('express');
const router = express.Router();
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCreatorProducts,
} = require('../controllers/productController');

// Public routes
router.get('/', listProducts);
router.get('/:id', optionalAuth, getProduct); // Optional auth if we want to track personalized views later
router.get('/creator/:slug', getCreatorProducts);

// Creator only routes
router.post('/', authenticate, authorize('creator', 'admin'), createProduct);
router.put('/:id', authenticate, authorize('creator', 'admin'), updateProduct);
router.delete('/:id', authenticate, authorize('creator', 'admin'), deleteProduct);

module.exports = router;
