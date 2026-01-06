import { NextFunction, Request, Response } from 'express';
import { TokenPayload, verifyAccessToken } from '../utils/jwt';
import { prisma } from '../utils/prisma';
import { ForbiddenError, UnauthorizedError } from './error';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload & { firstName: string; lastName: string };
    }
  }
}

/**
 * Middleware to authenticate JWT token
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }
    
    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);
    
    // Verify session exists and is valid
    const session = await prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: { user: { select: { firstName: true, lastName: true } } }
    });
    
    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedError('Session expired or invalid');
    }
    
    // Attach user to request
    req.user = {
      ...payload,
      firstName: session.user.firstName,
      lastName: session.user.lastName
    };
    
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Middleware to check if user has required role
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    
    next();
  };
}

/**
 * Middleware to check project access
 */
export async function checkProjectAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    
    const projectId = req.params.projectId || req.body.projectId;
    
    if (!projectId) {
      return next();
    }
    
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        shares: {
          where: { userId: req.user.userId }
        }
      }
    });
    
    if (!project) {
      throw new ForbiddenError('Project not found');
    }
    
    // Check if user is owner or has shared access
    const isOwner = project.ownerId === req.user.userId;
    const hasSharedAccess = project.shares.length > 0;
    const isPublic = project.visibility === 'PUBLIC';
    
    if (!isOwner && !hasSharedAccess && !isPublic) {
      throw new ForbiddenError('Access denied to this project');
    }
    
    // For write operations, check permission level
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !isOwner) {
      const share = project.shares[0];
      if (!share || !['EDIT', 'ADMIN'].includes(share.permission)) {
        throw new ForbiddenError('You do not have edit permissions for this project');
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Optional authentication - doesn't fail if no token provided
 */
export async function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
      const payload = verifyAccessToken(token);
      
      const session = await prisma.session.findUnique({
        where: { id: payload.sessionId },
        include: { user: { select: { firstName: true, lastName: true } } }
      });
      
      if (session && session.expiresAt >= new Date()) {
        req.user = {
          ...payload,
          firstName: session.user.firstName,
          lastName: session.user.lastName
        };
      }
    } catch {
      // Token invalid, continue without user
    }
    
    next();
  } catch (error) {
    next(error);
  }
}
