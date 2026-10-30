import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { AppError } from './errorHandler.js';
import type { User, Role, Bureau } from '@caselink/shared';

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  let token: string | undefined;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.access_token) {
    token = req.cookies.access_token;
  }

  if (!token) {
    return next(new AppError('Authentication required. Please sign in.', 401, 'UNAUTHORIZED'));
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as User;
    req.user = decoded;
    next();
  } catch (err: any) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Session expired. Please refresh your session.', 401, 'TOKEN_EXPIRED'));
    }
    return next(new AppError('Invalid authentication credentials.', 401, 'INVALID_TOKEN'));
  }
}

export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Role "${req.user.role}" does not have permission for this action.`,
          403,
          'FORBIDDEN'
        )
      );
    }
    next();
  };
}

export function enforceScope(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
  }

  // HQ Director / Admin has global cross-bureau visibility
  if (req.user.role === 'DIRECTOR' || req.user.role === 'ADMIN' || req.user.role === 'AUDITOR') {
    return next();
  }

  // Officers are scoped to their assigned Bureau
  // Attach user's bureau as query constraint
  if (req.method === 'GET' && !req.query.bureau) {
    req.query.bureau = req.user.bureau;
  }

  next();
}
