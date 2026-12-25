import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT containing only userId and role.
 */
function generateToken({ userId, role }) {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret === 'your_secret_key') {
    throw new Error('JWT_SECRET is not configured properly in server/.env');
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign({ userId, role }, secret, { expiresIn });
}

export default generateToken;
