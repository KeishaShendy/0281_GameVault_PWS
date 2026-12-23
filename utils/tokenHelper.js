const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error('JWT_ACCESS_SECRET belum diatur pada environment variable.');
  }
  return process.env.JWT_ACCESS_SECRET;
};

const getJwtOptions = () => ({
  issuer: process.env.JWT_ISSUER || 'gamevault-api',
  audience: process.env.JWT_AUDIENCE || 'gamevault-client',
  expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
});

const generateAccessToken = (user) => {
  const options = getJwtOptions();
  const payload = {
    sub: String(user.id),
    role: user.role,
    jti: crypto.randomUUID(),
  };

  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    issuer: options.issuer,
    audience: options.audience,
    expiresIn: options.expiresIn,
  });
};

const verifyAccessToken = (token) => {
  const options = getJwtOptions();
  return jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    issuer: options.issuer,
    audience: options.audience,
  });
};

const generateRefreshToken = () => {
  return crypto.randomBytes(48).toString('hex');
};

const hashRefreshToken = (rawToken) => {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
};

const getRefreshTokenExpiry = () => {
  const ttlDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + ttlDays);
  return expiresAt;
};

module.exports = {
  generateAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
};