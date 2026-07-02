const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getDashboardStats } = require('../controllers/creatorController');

router.get('/dashboard', authenticate, authorize('creator', 'admin'), getDashboardStats);

module.exports = router;
