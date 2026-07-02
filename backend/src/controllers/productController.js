const prisma = require('../config/db');

// ─── List Products (Public) ────────────────────────────
const listProducts = async (req, res) => {
  try {
    const {
      page = 1, limit = 12, category, minPrice, maxPrice,
      rating, search, sort = 'newest', featured,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build filters
    const where = {
      status: 'published',
      isActive: true,
      deletedAt: null,
    };

    if (category) {
      where.category = { slug: category };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (rating) {
      where.averageRating = { gte: parseFloat(rating) };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search.toLowerCase() } },
      ];
    }

    if (featured === 'true') {
      where.isFeatured = true;
    }

    // Build sort
    let orderBy = {};
    switch (sort) {
      case 'price_asc': orderBy = { price: 'asc' }; break;
      case 'price_desc': orderBy = { price: 'desc' }; break;
      case 'best_selling': orderBy = { salesCount: 'desc' }; break;
      case 'top_rated': orderBy = { averageRating: 'desc' }; break;
      case 'oldest': orderBy = { createdAt: 'asc' }; break;
      default: orderBy = { createdAt: 'desc' };
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          creator: {
            select: { id: true, storeName: true, storeSlug: true, avatarUrl: true, isVerified: true },
          },
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    console.error('List products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// ─── Get Single Product ────────────────────────────────
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { id: parseInt(id) || 0 },
          { slug: id },
        ],
        status: 'published',
        isActive: true,
        deletedAt: null,
      },
      include: {
        creator: {
          select: {
            id: true, storeName: true, storeSlug: true, avatarUrl: true,
            isVerified: true, bio: true, followersCount: true, totalSalesCount: true,
          },
        },
        category: { select: { id: true, name: true, slug: true } },
        files: {
          select: { id: true, fileName: true, fileSizeBytes: true, fileType: true, isMain: true },
        },
        reviews: {
          where: { status: 'approved' },
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            buyer: { select: { id: true, firstName: true, lastName: true, profileImageUrl: true } },
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Increment view count
    await prisma.product.update({
      where: { id: product.id },
      data: { viewsCount: { increment: 1 } },
    });

    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

// ─── Create Product (Creator) ──────────────────────────
const createProduct = async (req, res) => {
  try {
    const { title, description, categoryId, price, originalPrice, tags, coverImageUrl, licenseType } = req.body;

    if (!title || !description || !categoryId || !price || !coverImageUrl) {
      return res.status(400).json({ error: 'Title, description, category, price, and cover image are required' });
    }

    const creatorProfile = await prisma.creatorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!creatorProfile) {
      return res.status(403).json({ error: 'Creator profile not found. Please set up your store first.' });
    }

    // Generate slug
    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const product = await prisma.product.create({
      data: {
        creatorId: creatorProfile.id,
        title,
        slug,
        description,
        categoryId: parseInt(categoryId),
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        coverImageUrl,
        tags: tags || [],
        licenseType: licenseType || 'standard',
        status: 'draft',
      },
      include: {
        creator: { select: { id: true, storeName: true, storeSlug: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    res.status(201).json({ message: 'Product created', product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// ─── Update Product (Creator) ──────────────────────────
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const creatorProfile = await prisma.creatorProfile.findUnique({
      where: { userId: req.user.id },
    });

    const product = await prisma.product.findFirst({
      where: { id: parseInt(id), creatorId: creatorProfile?.id },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found or unauthorized' });
    }

    // Only allow certain fields to be updated
    const allowedFields = ['title', 'description', 'categoryId', 'price', 'originalPrice',
      'coverImageUrl', 'tags', 'licenseType', 'status', 'enableReviews'];

    const data = {};
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        if (field === 'price' || field === 'originalPrice') {
          data[field] = parseFloat(updates[field]);
        } else if (field === 'categoryId') {
          data[field] = parseInt(updates[field]);
        } else {
          data[field] = updates[field];
        }
      }
    }

    if (data.status === 'published' && !product.publishedAt) {
      data.publishedAt = new Date();
    }

    const updated = await prisma.product.update({
      where: { id: parseInt(id) },
      data,
      include: {
        creator: { select: { id: true, storeName: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    res.json({ message: 'Product updated', product: updated });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

// ─── Delete Product (Creator) ──────────────────────────
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const creatorProfile = await prisma.creatorProfile.findUnique({
      where: { userId: req.user.id },
    });

    const product = await prisma.product.findFirst({
      where: { id: parseInt(id), creatorId: creatorProfile?.id },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found or unauthorized' });
    }

    // Soft delete
    await prisma.product.update({
      where: { id: parseInt(id) },
      data: { deletedAt: new Date(), isActive: false, status: 'archived' },
    });

    res.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

// ─── Get Creator's Products ────────────────────────────
const getCreatorProducts = async (req, res) => {
  try {
    const { slug } = req.params;
    const { page = 1, limit = 12 } = req.query;

    const creator = await prisma.creatorProfile.findUnique({
      where: { storeSlug: slug },
      select: {
        id: true, storeName: true, storeSlug: true, avatarUrl: true, bannerUrl: true,
        bio: true, isVerified: true, followersCount: true, totalSalesCount: true, averageRating: true,
      },
    });

    if (!creator) {
      return res.status(404).json({ error: 'Creator not found' });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: { creatorId: creator.id, status: 'published', isActive: true, deletedAt: null },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.product.count({
        where: { creatorId: creator.id, status: 'published', isActive: true, deletedAt: null },
      }),
    ]);

    res.json({ creator, products, pagination: { page: parseInt(page), total, totalPages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    console.error('Get creator products error:', error);
    res.status(500).json({ error: 'Failed to fetch creator products' });
  }
};

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct, getCreatorProducts };
