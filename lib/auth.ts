import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
  return secret;
}

export function hashPassword(password: string) {
  return bcrypt.hashSync(password, 10);
}

export function comparePassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash);
}

export function signToken(payload: object, expiresIn: string | number = '7d') {
  return jwt.sign(payload, jwtSecret(), { expiresIn: expiresIn as any });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, jwtSecret());
  } catch {
    return null;
  }
}
