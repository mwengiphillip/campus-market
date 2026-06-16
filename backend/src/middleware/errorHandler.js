// Catches any request that didn't match a route.
function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
}

// Final error handler. Errors passed via next(err) land here.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);

  // Prisma unique constraint violation (e.g. duplicate email)
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'A record with that value already exists' });
  }

  const status = err.statusCode || 500;
  return res.status(status).json({ error: err.message || 'Internal server error' });
}

module.exports = { notFound, errorHandler };
