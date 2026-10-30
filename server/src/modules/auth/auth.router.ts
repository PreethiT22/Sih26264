import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { store } from '../../db/store.js';
import { config } from '../../config/index.js';
import { AppError } from '../../middleware/errorHandler.js';
import { authMiddleware } from '../../middleware/auth.js';
import { LoginRequestSchema } from '@caselink/shared';
import type { User } from '@caselink/shared';

export const authRouter = Router();

authRouter.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = LoginRequestSchema.parse(req.body);

    const user = await store.users.findOne({ email });
    if (!user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const userPayload: User = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      bureau: user.bureau,
      region: user.region,
      title: user.title
    };

    const accessToken = jwt.sign(userPayload, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRES_IN as any
    });

    const refreshToken = jwt.sign({ id: user.id }, config.JWT_REFRESH_SECRET, {
      expiresIn: config.JWT_REFRESH_EXPIRES_IN as any
    });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000 // 15 mins
    });

    res.json({
      success: true,
      data: {
        user: userPayload,
        accessToken,
        expiresIn: config.JWT_EXPIRES_IN
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies?.refresh_token;
    if (!refreshToken) {
      throw new AppError('Refresh token missing', 401, 'UNAUTHORIZED');
    }

    let decoded: any;
    try {
      decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);
    } catch {
      throw new AppError('Invalid refresh token', 401, 'INVALID_TOKEN');
    }

    const user = await store.users.findById(decoded.id);
    if (!user) {
      throw new AppError('User not found', 401, 'USER_NOT_FOUND');
    }

    const userPayload: User = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      bureau: user.bureau,
      region: user.region,
      title: user.title
    };

    const accessToken = jwt.sign(userPayload, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRES_IN as any
    });

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000
    });

    res.json({
      success: true,
      data: {
        user: userPayload,
        accessToken,
        expiresIn: config.JWT_EXPIRES_IN
      },
      requestId: req.id
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (req: Request, res: Response) => {
  res.clearCookie('refresh_token');
  res.clearCookie('access_token');
  res.json({
    success: true,
    data: { message: 'Logged out successfully' },
    requestId: req.id
  });
});

authRouter.get('/me', authMiddleware, (req: Request, res: Response) => {
  res.json({
    success: true,
    data: req.user,
    requestId: req.id
  });
});
