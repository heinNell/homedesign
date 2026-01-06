import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { errorHandler, notFoundHandler } from './middleware/error';
import { authRouter } from './routes/auth';
import { designRouter } from './routes/designs';
import { documentRouter } from './routes/documents';
import { exportRouter } from './routes/exports';
import { furnitureRouter } from './routes/furniture';
import { gardenPlanRouter } from './routes/gardenPlans';
import { landPlanRouter } from './routes/landPlans';
import { materialRouter } from './routes/materials';
import pdfExportsRouter from './routes/pdf-exports';
import { plantRouter } from './routes/plants';
import { projectRouter } from './routes/projects';
import { templateRouter } from './routes/templates';
import { setupSocketHandlers } from './socket';
import { logger } from './utils/logger';

const app = express();
const httpServer = createServer(app);

// Socket.io setup for real-time collaboration
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: { error: 'Too many requests, please try again later.' }
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRouter);
app.use('/api/projects', projectRouter);
app.use('/api/designs', designRouter);
app.use('/api/land-plans', landPlanRouter);
app.use('/api/garden-plans', gardenPlanRouter);
app.use('/api/templates', templateRouter);
app.use('/api/materials', materialRouter);
app.use('/api/furniture', furnitureRouter);
app.use('/api/plants', plantRouter);
app.use('/api/documents', documentRouter);
app.use('/api/exports', exportRouter);
app.use('/api/pdf', pdfExportsRouter);

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Setup socket handlers
setupSocketHandlers(io);

// Start server
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
  logger.info(`📡 WebSocket server ready`);
  logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export { app, io };
