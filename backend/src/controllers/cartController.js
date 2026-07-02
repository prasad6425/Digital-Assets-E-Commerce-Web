const prisma = require('../config/db');

// Add item to cart
const addToCart = async (req, res) => {
  res.json({ message: 'Add to cart not implemented yet' });
};

// Get cart
const getCart = async (req, res) => {
  res.json({ message: 'Get cart not implemented yet' });
};

// Remove from cart
const removeFromCart = async (req, res) => {
  res.json({ message: 'Remove from cart not implemented yet' });
};

module.exports = { addToCart, getCart, removeFromCart };
