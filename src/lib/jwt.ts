import 'dotenv/config';
import jwt from 'jsonwebtoken';

const envSecret = process.env.JWT_SECRET;
if (!envSecret) {
  throw new Error('JWT_SECRET no está definido en .env');
}
const secret: string = envSecret;

export function signToken(userId: number): string {
  return jwt.sign({ sub: userId }, secret, { expiresIn: '7d' });
}

export function verifyToken(token: string): number | null {
  try {
    const payload = jwt.verify(token, secret);
    const sub = Number(payload.sub);
    return Number.isInteger(sub) ? sub : null;
  } catch {
    return null;
  }
}
