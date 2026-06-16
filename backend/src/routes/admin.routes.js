const express = require('express');
const {
  listPendingSellers,
  approveSeller,
  rejectSeller,
} = require('../controllers/admin.controller');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a valid JWT for a user with role "admin".
router.use(authenticate, requireRole('admin'));

router.get('/sellers/pending', listPendingSellers);
router.patch('/sellers/:id/approve', approveSeller);
router.patch('/sellers/:id/reject', rejectSeller);

module.exports = router;
