import jwt from 'jsonwebtoken';

const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (isProduction) throw new Error('JWT_SECRET must be set in production.');
  return 'development_secret_change_me';
}

export function signToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: '8h' });
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret());
}
