const prisma = require('../config/prisma');

// GET /api/admin/sellers/pending
// Backs the "Pending Seller Verifications" table on the admin panel.
async function listPendingSellers(req, res, next) {
  try {
    const pending = await prisma.sellerProfile.findMany({
      where: { verifiedStatus: 'pending' },
      include: {
        user: { select: { id: true, name: true, email: true, suId: true, createdAt: true } },
      },
      orderBy: { joinedAt: 'asc' },
    });
    return res.json({ pending });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/admin/sellers/:id/approve
// Approves the seller profile and flips the linked user's isVerified flag.
async function approveSeller(req, res, next) {
  try {
    const { id } = req.params;
    const profile = await prisma.sellerProfile.update({
      where: { id },
      data: { verifiedStatus: 'approved', verifiedAt: new Date() },
    });
    await prisma.user.update({
      where: { id: profile.userId },
      data: { isVerified: true },
    });
    return res.json({ profile });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Seller profile not found' });
    }
    return next(err);
  }
}

// PATCH /api/admin/sellers/:id/reject
async function rejectSeller(req, res, next) {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const profile = await prisma.sellerProfile.update({
      where: { id },
      data: { verifiedStatus: 'rejected', verifiedAt: new Date() },
    });
    return res.json({ profile, reason: reason || null });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Seller profile not found' });
    }
    return next(err);
  }
}

module.exports = { listPendingSellers, approveSeller, rejectSeller };
