const { PrismaClient } = require('@prisma/client');

// Single shared Prisma client for the whole app. Using one instance avoids
// exhausting the PostgreSQL connection pool during dev hot-reloads.
//
// Note: you have @prisma/adapter-pg installed. On Prisma 6 the plain client
// below works perfectly for a normal Node server, so we don't need the
// adapter yet. If you later deploy somewhere that needs it (edge/serverless),
// you can switch to: new PrismaClient({ adapter: new PrismaPg(pool) }).
const prisma = new PrismaClient();

module.exports = prisma;
