const prisma = require('../config/prisma');

// POST /api/orders  (buyer)
// Body: { items: [{ productId, quantity }], deliveryAddress?, notes? }
// Creates an Order plus its OrderItems in one transaction, pricing each line
// from the product's current price. Status starts at "pending_payment"
// (actual M-Pesa payment is wired up in Phase 5).
async function createOrder(req, res, next) {
  try {
    const { items, deliveryAddress, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items must be a non-empty array' });
    }

    // Load all referenced products in one query.
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    // Build order-item rows, validating each line.
    const orderItems = [];
    let total = 0;
    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return res.status(400).json({ error: `Product ${item.productId} is unavailable` });
      }
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ error: `Invalid quantity for ${product.name}` });
      }
      const unitPrice = Number(product.price);
      const subtotal = unitPrice * quantity;
      total += subtotal;
      orderItems.push({ productId: product.id, quantity, unitPrice, subtotal });
    }

    const order = await prisma.order.create({
      data: {
        buyerId: req.user.id,
        totalAmount: total,
        deliveryAddress: deliveryAddress || null,
        notes: notes || null,
        items: { create: orderItems },
      },
      include: { items: { include: { product: { select: { id: true, name: true } } } } },
    });

    return res.status(201).json({ order });
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders  (buyer) - the logged-in buyer's orders
async function listMyOrders(req, res, next) {
  try {
    const orders = await prisma.order.findMany({
      where: { buyerId: req.user.id },
      include: {
        items: { include: { product: { select: { id: true, name: true } } } },
        payment: true,
      },
      orderBy: { placedAt: 'desc' },
    });
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders/:id  (buyer who owns it)
async function getOrder(req, res, next) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: { include: { product: { select: { id: true, name: true } } } },
        payment: true,
      },
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.buyerId !== req.user.id) {
      return res.status(403).json({ error: 'This is not your order' });
    }
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
}

// GET /api/orders/seller/incoming  (verified seller)
// Orders that contain at least one of this seller's products.
async function listSellerOrders(req, res, next) {
  try {
    const orders = await prisma.order.findMany({
      where: { items: { some: { product: { sellerId: req.sellerProfile.id } } } },
      include: {
        buyer: { select: { id: true, name: true, phone: true } },
        // Only include this seller's items, not other sellers' lines.
        items: {
          where: { product: { sellerId: req.sellerProfile.id } },
          include: { product: { select: { id: true, name: true } } },
        },
      },
      orderBy: { placedAt: 'desc' },
    });
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createOrder, listMyOrders, getOrder, listSellerOrders };
