import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function signToken(payload: { id: string; email: string; role: string }): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);
}

export function verifyToken(token: string): { id: string; email: string; role: string } {
  return jwt.verify(token, env.JWT_SECRET) as { id: string; email: string; role: string };
}
