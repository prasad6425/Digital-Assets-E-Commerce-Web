const prisma = require('../config/db');

const getDashboardStats = async (req, res) => {
  try {
    const creator = await prisma.creatorProfile.findUnique({
      where: { userId: req.user.id }
    });

    if (!creator) {
      return res.status(404).json({ error: 'Creator profile not found' });
    }

    const [products, totalSales, totalViews] = await Promise.all([
      prisma.product.findMany({
        where: { creatorId: creator.id, deletedAt: null },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.orderItem.count({
        where: { creatorId: creator.id, order: { status: 'paid' } }
      }),
      prisma.product.aggregate({
        where: { creatorId: creator.id, deletedAt: null },
        _sum: { viewsCount: true }
      })
    ]);

    const recentOrders = await prisma.orderItem.findMany({
      where: { creatorId: creator.id, order: { status: 'paid' } },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        order: {
          include: { buyer: { select: { email: true, firstName: true, lastName: true } } }
        },
        product: { select: { title: true } }
      }
    });

    res.json({
      stats: {
        totalRevenue: creator.totalEarnings,
        totalSales: totalSales || 0,
        storeViews: totalViews._sum.viewsCount || 0,
      },
      products,
      recentOrders
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

module.exports = { getDashboardStats };
