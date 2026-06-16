const express = require('express');
const { listMySuppliers, createSupplier } = require('../controllers/supplier.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const { requireApprovedSeller } = require('../middleware/sellerProfile');

const router = express.Router();

const sellerOnly = [authenticate, requireRole('seller'), requireApprovedSeller];

router.get('/', sellerOnly, listMySuppliers);
router.post('/', sellerOnly, createSupplier);

module.exports = router;
