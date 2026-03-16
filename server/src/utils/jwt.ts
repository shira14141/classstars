import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signToken(userId: string, role: string): string {
  return jwt.sign({ userId, role }, env.JWT_SECRET as jwt.Secret, {
    expiresIn: '7d',
  } as jwt.SignOptions);
}

export function verifyToken(token: string): { userId: string; role: string } {
  return jwt.verify(token, env.JWT_SECRET as jwt.Secret) as { userId: string; role: string };
}
