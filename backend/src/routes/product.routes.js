const express = require('express');
const {
  listProducts,
  getProduct,
  listMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/product.controller');
const { linkSupplier, unlinkSupplier } = require('../controllers/supplier.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const { requireApprovedSeller } = require('../middleware/sellerProfile');

const router = express.Router();

const sellerOnly = [authenticate, requireRole('seller'), requireApprovedSeller];

// Seller's own products (must come before "/:id" so "mine" isn't treated as an id)
router.get('/mine', sellerOnly, listMyProducts);

// Public catalogue
router.get('/', listProducts);
router.get('/:id', getProduct);

// Seller CRUD
router.post('/', sellerOnly, createProduct);
router.put('/:id', sellerOnly, updateProduct);
router.delete('/:id', sellerOnly, deleteProduct);

// Product <-> supplier links (owner seller)
router.post('/:productId/suppliers', sellerOnly, linkSupplier);
router.delete('/:productId/suppliers/:linkId', sellerOnly, unlinkSupplier);

module.exports = router;
