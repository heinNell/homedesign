import { Router } from 'express';
import fs from 'fs';
import { authenticate, checkProjectAccess } from '../middleware/auth';
import { asyncHandler, NotFoundError, ValidationError } from '../middleware/error';
import { uploadDocument } from '../middleware/upload';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';

export const documentRouter = Router();

documentRouter.use(authenticate);

// Get all documents for a project
documentRouter.get('/project/:projectId', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { type } = req.query;
  
  const where: any = { projectId: req.params.projectId };
  
  if (type) {
    where.type = type;
  }
  
  const documents = await prisma.document.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
  
  res.json({
    success: true,
    data: documents
  });
}));

// Get document by ID
documentRouter.get('/:documentId', asyncHandler(async (req: any, res: any) => {
  const document = await prisma.document.findUnique({
    where: { id: req.params.documentId },
    include: {
      project: { select: { id: true, name: true, ownerId: true } }
    }
  });
  
  if (!document) {
    throw new NotFoundError('Document not found');
  }
  
  res.json({
    success: true,
    data: document
  });
}));

// Upload document
documentRouter.post('/project/:projectId', checkProjectAccess, uploadDocument.single('file'), asyncHandler(async (req: any, res: any) => {
  if (!req.file) {
    throw new ValidationError('No file uploaded');
  }
  
  const { type = 'OTHER', description, tags } = req.body;
  
  const document = await prisma.document.create({
    data: {
      projectId: req.params.projectId,
      name: req.body.name || req.file.originalname,
      type,
      filename: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      description,
      tags: tags ? JSON.parse(tags) : []
    }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: req.params.projectId,
      userId: req.user!.userId,
      action: 'CREATED',
      description: `Uploaded document "${document.name}"`
    }
  });
  
  logger.info(`Document uploaded: ${document.id} by ${req.user!.email}`);
  
  res.status(201).json({
    success: true,
    data: document
  });
}));

// Upload multiple documents
documentRouter.post('/project/:projectId/bulk', checkProjectAccess, uploadDocument.array('files', 10), asyncHandler(async (req: any, res: any) => {
  if (!req.files || req.files.length === 0) {
    throw new ValidationError('No files uploaded');
  }
  
  const { type = 'OTHER' } = req.body;
  
  const documents = await Promise.all(
    (req.files as Express.Multer.File[]).map(file =>
      prisma.document.create({
        data: {
          projectId: req.params.projectId,
          name: file.originalname,
          type,
          filename: file.filename,
          mimeType: file.mimetype,
          size: file.size,
          path: file.path
        }
      })
    )
  );
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: req.params.projectId,
      userId: req.user!.userId,
      action: 'CREATED',
      description: `Uploaded ${documents.length} documents`
    }
  });
  
  res.status(201).json({
    success: true,
    data: documents
  });
}));

// Update document metadata
documentRouter.patch('/:documentId', asyncHandler(async (req: any, res: any) => {
  const { name, type, description, tags } = req.body;
  
  const document = await prisma.document.update({
    where: { id: req.params.documentId },
    data: {
      ...(name && { name }),
      ...(type && { type }),
      ...(description !== undefined && { description }),
      ...(tags && { tags })
    }
  });
  
  res.json({
    success: true,
    data: document
  });
}));

// Delete document
documentRouter.delete('/:documentId', asyncHandler(async (req: any, res: any) => {
  const document = await prisma.document.findUnique({
    where: { id: req.params.documentId }
  });
  
  if (!document) {
    throw new NotFoundError('Document not found');
  }
  
  // Delete file from disk
  try {
    fs.unlinkSync(document.path);
  } catch (error) {
    logger.warn(`Failed to delete file: ${document.path}`);
  }
  
  await prisma.document.delete({
    where: { id: req.params.documentId }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: document.projectId,
      userId: req.user!.userId,
      action: 'DELETED',
      description: `Deleted document "${document.name}"`
    }
  });
  
  res.json({
    success: true,
    message: 'Document deleted'
  });
}));

// Download document
documentRouter.get('/:documentId/download', asyncHandler(async (req: any, res: any) => {
  const document = await prisma.document.findUnique({
    where: { id: req.params.documentId }
  });
  
  if (!document) {
    throw new NotFoundError('Document not found');
  }
  
  // Check if file exists
  if (!fs.existsSync(document.path)) {
    throw new NotFoundError('File not found on server');
  }
  
  res.download(document.path, document.name);
}));

// Get document types
documentRouter.get('/meta/types', asyncHandler(async (req: any, res: any) => {
  const types = [
    { value: 'PLAN', label: 'Plans & Drawings' },
    { value: 'PERMIT', label: 'Permits' },
    { value: 'CONTRACT', label: 'Contracts' },
    { value: 'INVOICE', label: 'Invoices' },
    { value: 'RECEIPT', label: 'Receipts' },
    { value: 'PHOTO', label: 'Photos' },
    { value: 'REPORT', label: 'Reports' },
    { value: 'SPECIFICATION', label: 'Specifications' },
    { value: 'OTHER', label: 'Other' }
  ];
  
  res.json({
    success: true,
    data: types
  });
}));
