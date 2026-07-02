const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { createOrder, getOrder, getUserOrders } = require('../controllers/orderController');

router.post('/', authenticate, createOrder);
router.get('/', authenticate, getUserOrders);
router.get('/:id', authenticate, getOrder);

module.exports = router;
