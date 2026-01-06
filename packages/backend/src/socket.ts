import { Server, Socket } from 'socket.io';
import { verifyAccessToken } from './utils/jwt';
import { logger } from './utils/logger';
import { prisma } from './utils/prisma';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  email?: string;
}

// Track connected users per project
const projectRooms: Map<string, Set<string>> = new Map();

export function setupSocketHandlers(io: Server) {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication required'));
      }
      
      const payload = verifyAccessToken(token);
      
      // Verify session
      const session = await prisma.session.findUnique({
        where: { id: payload.sessionId }
      });
      
      if (!session || session.expiresAt < new Date()) {
        return next(new Error('Session expired'));
      }
      
      socket.userId = payload.userId;
      socket.email = payload.email;
      
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`User connected: ${socket.email} (${socket.id})`);

    // Join project room for collaboration
    socket.on('join-project', async (projectId: string) => {
      try {
        // Verify user has access to project
        const project = await prisma.project.findFirst({
          where: {
            id: projectId,
            OR: [
              { ownerId: socket.userId },
              { shares: { some: { userId: socket.userId } } },
              { visibility: 'PUBLIC' }
            ]
          }
        });
        
        if (!project) {
          socket.emit('error', { message: 'Access denied to project' });
          return;
        }
        
        socket.join(`project:${projectId}`);
        
        // Track user in room
        if (!projectRooms.has(projectId)) {
          projectRooms.set(projectId, new Set());
        }
        projectRooms.get(projectId)!.add(socket.userId!);
        
        // Notify others in room
        socket.to(`project:${projectId}`).emit('user-joined', {
          userId: socket.userId,
          email: socket.email,
          projectId
        });
        
        // Send current collaborators list
        const collaborators = Array.from(projectRooms.get(projectId) || []);
        socket.emit('collaborators', { projectId, users: collaborators });
        
        logger.info(`User ${socket.email} joined project ${projectId}`);
      } catch (error) {
        socket.emit('error', { message: 'Failed to join project' });
      }
    });

    // Leave project room
    socket.on('leave-project', (projectId: string) => {
      socket.leave(`project:${projectId}`);
      
      if (projectRooms.has(projectId)) {
        projectRooms.get(projectId)!.delete(socket.userId!);
        
        if (projectRooms.get(projectId)!.size === 0) {
          projectRooms.delete(projectId);
        }
      }
      
      socket.to(`project:${projectId}`).emit('user-left', {
        userId: socket.userId,
        email: socket.email,
        projectId
      });
      
      logger.info(`User ${socket.email} left project ${projectId}`);
    });

    // Design updates
    socket.on('design-update', async (data: {
      projectId: string;
      designId: string;
      changes: any;
      cursor?: { x: number; y: number };
    }) => {
      const { projectId, designId, changes, cursor } = data;
      
      // Broadcast to others in the project room
      socket.to(`project:${projectId}`).emit('design-updated', {
        designId,
        changes,
        userId: socket.userId,
        email: socket.email,
        cursor,
        timestamp: Date.now()
      });
    });

    // Cursor position updates (for showing collaborator cursors)
    socket.on('cursor-move', (data: {
      projectId: string;
      designId: string;
      position: { x: number; y: number };
      viewport?: { x: number; y: number; zoom: number };
    }) => {
      socket.to(`project:${data.projectId}`).emit('cursor-moved', {
        ...data,
        userId: socket.userId,
        email: socket.email
      });
    });

    // Element selection (for showing what others are editing)
    socket.on('element-select', (data: {
      projectId: string;
      designId: string;
      elementId: string | null;
    }) => {
      socket.to(`project:${data.projectId}`).emit('element-selected', {
        ...data,
        userId: socket.userId,
        email: socket.email
      });
    });

    // Chat messages within project
    socket.on('chat-message', async (data: {
      projectId: string;
      message: string;
    }) => {
      const { projectId, message } = data;
      
      // Save as comment
      const comment = await prisma.comment.create({
        data: {
          projectId,
          userId: socket.userId!,
          content: message
        },
        include: {
          user: {
            select: { id: true, firstName: true, lastName: true, avatar: true }
          }
        }
      });
      
      // Broadcast to all in project room (including sender)
      io.to(`project:${projectId}`).emit('chat-message', {
        id: comment.id,
        message,
        user: comment.user,
        timestamp: comment.createdAt
      });
    });

    // Typing indicator
    socket.on('typing-start', (projectId: string) => {
      socket.to(`project:${projectId}`).emit('user-typing', {
        userId: socket.userId,
        email: socket.email
      });
    });

    socket.on('typing-stop', (projectId: string) => {
      socket.to(`project:${projectId}`).emit('user-stopped-typing', {
        userId: socket.userId
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.email} (${socket.id})`);
      
      // Remove from all project rooms
      projectRooms.forEach((users, projectId) => {
        if (users.has(socket.userId!)) {
          users.delete(socket.userId!);
          
          socket.to(`project:${projectId}`).emit('user-left', {
            userId: socket.userId,
            email: socket.email,
            projectId
          });
          
          if (users.size === 0) {
            projectRooms.delete(projectId);
          }
        }
      });
    });

    // Error handling
    socket.on('error', (error) => {
      logger.error(`Socket error for user ${socket.email}: ${error.message}`);
    });
  });

  return io;
}
