const prisma = require('../config/prisma');

// GET /api/suppliers  (seller) - suppliers this user registered
async function listMySuppliers(req, res, next) {
  try {
    const suppliers = await prisma.supplier.findMany({
      where: { registeredBy: req.user.id, isActive: true },
      orderBy: { registeredAt: 'desc' },
    });
    return res.json({ suppliers });
  } catch (err) {
    return next(err);
  }
}

// POST /api/suppliers  (seller)
async function createSupplier(req, res, next) {
  try {
    const { name, contactPhone, contactEmail, stockTypes } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'name is required' });
    }

    const supplier = await prisma.supplier.create({
      data: {
        registeredBy: req.user.id,
        name,
        contactPhone: contactPhone || null,
        contactEmail: contactEmail || null,
        stockTypes: stockTypes || null,
      },
    });

    return res.status(201).json({ supplier });
  } catch (err) {
    return next(err);
  }
}

// POST /api/products/:productId/suppliers  (owner seller)
// Links an existing supplier to one of the seller's products.
async function linkSupplier(req, res, next) {
  try {
    const { productId } = req.params;
    const { supplierId, priority } = req.body;

    if (!supplierId) return res.status(400).json({ error: 'supplierId is required' });

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (product.sellerId !== req.sellerProfile.id) {
      return res.status(403).json({ error: 'You can only manage links on your own products' });
    }

    const supplier = await prisma.supplier.findUnique({ where: { id: supplierId } });
    if (!supplier || supplier.registeredBy !== req.user.id) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    const link = await prisma.productSupplierLink.create({
      data: { productId, supplierId, priority: Number(priority) || 1 },
      include: { supplier: { select: { id: true, name: true } } },
    });

    return res.status(201).json({ link });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'That supplier is already linked to this product' });
    }
    return next(err);
  }
}

// DELETE /api/products/:productId/suppliers/:linkId  (owner seller)
async function unlinkSupplier(req, res, next) {
  try {
    const { productId, linkId } = req.params;

    const link = await prisma.productSupplierLink.findUnique({
      where: { id: linkId },
      include: { product: true },
    });
    if (!link || link.productId !== productId) {
      return res.status(404).json({ error: 'Link not found' });
    }
    if (link.product.sellerId !== req.sellerProfile.id) {
      return res.status(403).json({ error: 'You can only manage links on your own products' });
    }

    await prisma.productSupplierLink.delete({ where: { id: linkId } });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listMySuppliers, createSupplier, linkSupplier, unlinkSupplier };
