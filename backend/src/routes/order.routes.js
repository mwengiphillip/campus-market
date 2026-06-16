const express = require('express');
const {
  createOrder,
  listMyOrders,
  getOrder,
  listSellerOrders,
} = require('../controllers/order.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const { requireApprovedSeller } = require('../middleware/sellerProfile');

const router = express.Router();

// Seller incoming orders (before "/:id")
router.get('/seller/incoming', authenticate, requireRole('seller'), requireApprovedSeller, listSellerOrders);

// Buyer
router.post('/', authenticate, createOrder);
router.get('/', authenticate, listMyOrders);
router.get('/:id', authenticate, getOrder);

module.exports = router;
