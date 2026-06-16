const bcrypt = require('bcrypt');
const prisma = require('../config/prisma');
const { signToken } = require('../utils/jwt');

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 12);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Strip the password hash before returning a user to the client.
function sanitizeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

// Lightweight validation (keeps us off an extra dependency like
// express-validator). Returns an array of human-readable error strings.
function validateRegister(body) {
  const errors = [];
  const { name, email, password, role, businessName } = body;

  if (!name || !name.trim()) errors.push('name is required');
  if (!email || !EMAIL_RE.test(email)) errors.push('a valid email is required');
  if (!password || password.length < 8) errors.push('password must be at least 8 characters');
  if (!['buyer', 'seller'].includes(role)) errors.push('role must be "buyer" or "seller"');
  if (role === 'seller' && (!businessName || !businessName.trim())) {
    errors.push('businessName is required for seller accounts');
  }
  return errors;
}

// POST /api/auth/register
// Buyers are usable immediately. Sellers are created with
// sellerProfile.verifiedStatus = "pending" and must be approved by an admin
// before storefront features unlock.
async function register(req, res, next) {
  try {
    const errors = validateRegister(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const { name, email, password, phone, suId, role, businessName, campusLocation } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone,
        suId,
        role,
        sellerProfile:
          role === 'seller'
            ? { create: { businessName, campusLocation } }
            : undefined,
      },
      include: { sellerProfile: true },
    });

    const token = signToken({ id: user.id, role: user.role });
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { sellerProfile: true },
    });

    // Same response whether the email is unknown or the password is wrong,
    // so we don't leak which emails are registered.
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken({ id: user.id, role: user.role });
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

// GET /api/auth/me
// Used by the frontend on load to restore the session from a stored JWT.
async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { sellerProfile: true },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, me };
