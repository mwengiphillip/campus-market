const prisma = require('../config/prisma');

// Loads the logged-in user's seller profile and ensures it's approved,
// then attaches it as req.sellerProfile. Use on routes where only a verified
// seller may act (creating/editing products, registering suppliers).
//
// Run after authenticate + requireRole('seller').
async function requireApprovedSeller(req, res, next) {
  try {
    const profile = await prisma.sellerProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!profile) {
      return res.status(403).json({ error: 'No seller profile found for this account' });
    }
    if (profile.verifiedStatus !== 'approved') {
      return res
        .status(403)
        .json({ error: 'Your seller account must be approved before you can do this' });
    }

    req.sellerProfile = profile;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireApprovedSeller };
