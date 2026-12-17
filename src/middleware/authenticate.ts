import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { verifyToken } from '../utils/jwt';
import prisma from '../config/prisma';
import { AppError } from './errorHandler';

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401);
    }
    const token = authHeader.split(' ')[1];
    let payload: { id: string; email: string; role: string };
    try {
      payload = verifyToken(token);
    } catch (jwtErr) {
      if (jwtErr instanceof jwt.JsonWebTokenError || jwtErr instanceof jwt.TokenExpiredError) {
        throw new AppError('Invalid or expired token', 401);
      }
      throw jwtErr;
    }
    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user) {
      throw new AppError('Account not found', 401);
    }
    if (user.accountStatus !== 'ACTIVE') {
      throw new AppError('Account is not active', 403);
    }
    req.user = { id: user.id, email: user.email, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}
