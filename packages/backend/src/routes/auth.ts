import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { asyncHandler, ConflictError, NotFoundError, UnauthorizedError } from '../middleware/error';
import
    {
        generateAccessToken,
        generateRefreshToken,
        getRefreshTokenExpiration,
        getTokenExpiration,
        verifyRefreshToken
    } from '../utils/jwt';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';
import { loginSchema, registerSchema, validateRequest } from '../utils/validation';

export const authRouter = Router();

// Register new user
authRouter.post('/register', asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(registerSchema, req.body);
  
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email }
  });
  
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }
  
  // Hash password
  const passwordHash = await bcrypt.hash(data.password, 12);
  
  // Create user
  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      createdAt: true
    }
  });
  
  // Generate tokens
  const { token, sessionId } = generateAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });
  
  const refreshToken = generateRefreshToken(user.id, sessionId);
  
  // Create session
  await prisma.session.create({
    data: {
      id: sessionId,
      userId: user.id,
      token,
      refreshToken,
      expiresAt: getRefreshTokenExpiration(),
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip
    }
  });
  
  logger.info(`New user registered: ${user.email}`);
  
  res.status(201).json({
    success: true,
    data: {
      user,
      accessToken: token,
      refreshToken,
      expiresAt: getTokenExpiration()
    }
  });
}));

// Login
authRouter.post('/login', asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(loginSchema, req.body);
  
  // Find user
  const user = await prisma.user.findUnique({
    where: { email: data.email }
  });
  
  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }
  
  // Verify password
  const isValidPassword = await bcrypt.compare(data.password, user.passwordHash);
  
  if (!isValidPassword) {
    throw new UnauthorizedError('Invalid credentials');
  }
  
  // Generate tokens
  const { token, sessionId } = generateAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });
  
  const refreshToken = generateRefreshToken(user.id, sessionId);
  
  // Create session
  await prisma.session.create({
    data: {
      id: sessionId,
      userId: user.id,
      token,
      refreshToken,
      expiresAt: getRefreshTokenExpiration(),
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip
    }
  });
  
  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() }
  });
  
  logger.info(`User logged in: ${user.email}`);
  
  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar
      },
      accessToken: token,
      refreshToken,
      expiresAt: getTokenExpiration()
    }
  });
}));

// Refresh token
authRouter.post('/refresh', asyncHandler(async (req: any, res: any) => {
  const { refreshToken } = req.body;
  
  if (!refreshToken) {
    throw new UnauthorizedError('Refresh token required');
  }
  
  // Verify refresh token
  const payload = verifyRefreshToken(refreshToken);
  
  // Find session
  const session = await prisma.session.findFirst({
    where: {
      userId: payload.userId,
      refreshToken,
      expiresAt: { gt: new Date() }
    },
    include: { user: true }
  });
  
  if (!session) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }
  
  // Generate new tokens
  const { token: newToken, sessionId } = generateAccessToken({
    userId: session.user.id,
    email: session.user.email,
    role: session.user.role
  });
  
  const newRefreshToken = generateRefreshToken(session.user.id, sessionId);
  
  // Update session
  await prisma.session.update({
    where: { id: session.id },
    data: {
      id: sessionId,
      token: newToken,
      refreshToken: newRefreshToken,
      expiresAt: getRefreshTokenExpiration()
    }
  });
  
  res.json({
    success: true,
    data: {
      accessToken: newToken,
      refreshToken: newRefreshToken,
      expiresAt: getTokenExpiration()
    }
  });
}));

// Logout
authRouter.post('/logout', authenticate, asyncHandler(async (req: any, res: any) => {
  // Delete session
  await prisma.session.delete({
    where: { id: req.user!.sessionId }
  });
  
  logger.info(`User logged out: ${req.user!.email}`);
  
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
}));

// Logout all sessions
authRouter.post('/logout-all', authenticate, asyncHandler(async (req: any, res: any) => {
  await prisma.session.deleteMany({
    where: { userId: req.user!.userId }
  });
  
  logger.info(`All sessions cleared for user: ${req.user!.email}`);
  
  res.json({
    success: true,
    message: 'All sessions terminated'
  });
}));

// Get current user
authRouter.get('/me', authenticate, asyncHandler(async (req: any, res: any) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      avatar: true,
      role: true,
      isVerified: true,
      preferences: true,
      createdAt: true,
      lastLoginAt: true,
      _count: {
        select: { projects: true }
      }
    }
  });
  
  if (!user) {
    throw new NotFoundError('User not found');
  }
  
  res.json({
    success: true,
    data: user
  });
}));

// Update current user
authRouter.patch('/me', authenticate, asyncHandler(async (req: any, res: any) => {
  const { firstName, lastName, avatar, preferences } = req.body;
  
  const user = await prisma.user.update({
    where: { id: req.user!.userId },
    data: {
      ...(firstName && { firstName }),
      ...(lastName && { lastName }),
      ...(avatar && { avatar }),
      ...(preferences && { preferences })
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      avatar: true,
      role: true,
      preferences: true
    }
  });
  
  res.json({
    success: true,
    data: user
  });
}));

// Change password
authRouter.post('/change-password', authenticate, asyncHandler(async (req: any, res: any) => {
  const { currentPassword, newPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    throw new UnauthorizedError('Current and new password are required');
  }
  
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId }
  });
  
  if (!user) {
    throw new NotFoundError('User not found');
  }
  
  // Verify current password
  const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
  
  if (!isValid) {
    throw new UnauthorizedError('Current password is incorrect');
  }
  
  // Hash new password
  const passwordHash = await bcrypt.hash(newPassword, 12);
  
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash }
  });
  
  // Invalidate all other sessions
  await prisma.session.deleteMany({
    where: {
      userId: user.id,
      id: { not: req.user!.sessionId }
    }
  });
  
  res.json({
    success: true,
    message: 'Password changed successfully'
  });
}));
