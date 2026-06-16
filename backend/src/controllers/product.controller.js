const prisma = require('../config/prisma');

const STOCK_STATUSES = ['in_stock', 'out_of_stock', 'made_to_order'];

// GET /api/products  (public)
// Optional query params: category, search, sellerId. Only active products.
async function listProducts(req, res, next) {
  try {
    const { category, search, sellerId } = req.query;

    const where = { isActive: true };
    if (category) where.category = category;
    if (sellerId) where.sellerId = sellerId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        seller: { select: { id: true, businessName: true, campusLocation: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ products });
  } catch (err) {
    return next(err);
  }
}

// GET /api/products/:id  (public)
async function getProduct(req, res, next) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        seller: { select: { id: true, businessName: true, campusLocation: true, bio: true } },
        supplierLinks: { include: { supplier: { select: { id: true, name: true } } } },
      },
    });

    if (!product) return res.status(404).json({ error: 'Product not found' });
    return res.json({ product });
  } catch (err) {
    return next(err);
  }
}

// GET /api/products/mine  (seller) - the logged-in seller's own products
async function listMyProducts(req, res, next) {
  try {
    const products = await prisma.product.findMany({
      where: { sellerId: req.sellerProfile.id },
      include: {
        supplierLinks: { include: { supplier: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ products });
  } catch (err) {
    return next(err);
  }
}

function validateProduct(body) {
  const errors = [];
  if (!body.name || !body.name.trim()) errors.push('name is required');
  if (!body.category || !body.category.trim()) errors.push('category is required');
  const price = Number(body.price);
  if (Number.isNaN(price) || price < 0) errors.push('price must be a non-negative number');
  if (body.stockStatus && !STOCK_STATUSES.includes(body.stockStatus)) {
    errors.push(`stockStatus must be one of: ${STOCK_STATUSES.join(', ')}`);
  }
  return errors;
}

// POST /api/products  (verified seller)
async function createProduct(req, res, next) {
  try {
    const errors = validateProduct(req.body);
    if (errors.length) return res.status(400).json({ errors });

    const { name, category, price, description, attributes, stockStatus } = req.body;

    const product = await prisma.product.create({
      data: {
        sellerId: req.sellerProfile.id,
        name,
        category,
        price: Number(price),
        description: description || null,
        attributes: attributes ?? undefined,
        stockStatus: stockStatus || 'in_stock',
      },
    });

    return res.status(201).json({ product });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/products/:id  (owner seller)
async function updateProduct(req, res, next) {
  try {
    const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: 'Product not found' });
    if (existing.sellerId !== req.sellerProfile.id) {
      return res.status(403).json({ error: 'You can only edit your own products' });
    }

    const errors = validateProduct({ ...existing, ...req.body });
    if (errors.length) return res.status(400).json({ errors });

    const { name, category, price, description, attributes, stockStatus, isActive } = req.body;

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        name,
        category,
        price: price !== undefined ? Number(price) : undefined,
        description,
        attributes: attributes ?? undefined,
        stockStatus,
        isActive,
      },
    });

    return res.json({ product });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/products/:id  (owner seller) - soft delete (isActive = false)
async function deleteProduct(req, res, next) {
  try {
    const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: 'Product not found' });
    if (existing.sellerId !== req.sellerProfile.id) {
      return res.status(403).json({ error: 'You can only delete your own products' });
    }

    // Soft delete keeps the product around for any historical order items.
    await prisma.product.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });

    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listProducts,
  getProduct,
  listMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
