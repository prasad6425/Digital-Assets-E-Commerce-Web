const prisma = require('../config/db');

const razorpayWebhook = async (req, res) => {
  res.json({ received: true });
};

module.exports = { razorpayWebhook };
