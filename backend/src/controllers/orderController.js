const prisma = require('../config/db');
const crypto = require('crypto');

const createOrder = async (req, res) => {
  try {
    const { items, totalAmount } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'No items in order' });
    }

    const orderNumber = 'ORD-' + crypto.randomBytes(4).toString('hex').toUpperCase();

    // Fetch products to get accurate prices and creator IDs
    const productIds = items.map((item) => parseInt(item.id));
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } }
    });

    const productMap = {};
    products.forEach(p => productMap[p.id] = p);

    const orderItemsData = items.map(item => {
      const product = productMap[item.id];
      const price = parseFloat(product.price);
      // For MVP, simplistic commission structure
      const platformFee = price * 0.10;
      const creatorEarning = price - platformFee;

      return {
        productId: product.id,
        creatorId: product.creatorId,
        priceAtPurchase: price,
        platformFee,
        creatorEarning,
        quantity: 1, // assume digital products = 1
      };
    });

    const calculatedTotal = orderItemsData.reduce((sum, item) => sum + item.priceAtPurchase, 0);

    const order = await prisma.order.create({
      data: {
        orderNumber,
        buyerId: req.user.id,
        status: 'paid', // Mock direct payment success
        totalAmount: calculatedTotal,
        items: {
          create: orderItemsData
        },
        paidAt: new Date()
      },
      include: {
        items: true
      }
    });

    // Update creator earnings and product sales
    for (const item of orderItemsData) {
      await prisma.creatorProfile.update({
        where: { id: item.creatorId },
        data: { 
          totalEarnings: { increment: item.creatorEarning },
          totalSalesCount: { increment: 1 }
        }
      });
      await prisma.product.update({
        where: { id: item.productId },
        data: { 
          salesCount: { increment: 1 },
          revenueTotal: { increment: item.priceAtPurchase }
        }
      });
    }

    res.status(201).json({ message: 'Order created', order });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

const getOrder = async (req, res) => {
  res.json({ message: 'Get order not implemented yet' });
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { buyerId: req.user.id, status: 'paid' },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, coverImageUrl: true, price: true },
            },
            creator: {
              select: { storeName: true, storeSlug: true }
            }
          }
        }
      }
    });

    res.json({ orders });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ error: 'Failed to fetch user orders' });
  }
};

module.exports = { createOrder, getOrder, getUserOrders };
