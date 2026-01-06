import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { ValidationError } from './error';

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || 'uploads';
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  }
});

// File filter
const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Allowed file types
  const allowedTypes: Record<string, string[]> = {
    image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    document: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ],
    model: ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream'],
    all: [] // Will be filled with all types
  };
  
  allowedTypes.all = [
    ...allowedTypes.image,
    ...allowedTypes.document,
    ...allowedTypes.model
  ];
  
  const uploadType = (req as any).uploadType || 'all';
  const allowed = allowedTypes[uploadType] || allowedTypes.all;
  
  if (allowed.length === 0 || allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError(`File type ${file.mimetype} is not allowed`));
  }
};

// Create multer instance
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '52428800'), // 50MB default
    files: 10
  }
});

// Specific upload handlers
export const uploadImage = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (imageTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ValidationError('Only image files are allowed'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB for images
    files: 5
  }
});

export const uploadDocument = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const docTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png'
    ];
    if (docTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ValidationError('Only document files are allowed'));
    }
  },
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB for documents
    files: 10
  }
});

export const upload3DModel = multer({
  storage,
  fileFilter: (req, file, cb) => {
    // 3D models often come as octet-stream
    const modelTypes = ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream'];
    const modelExtensions = ['.glb', '.gltf', '.obj', '.fbx'];
    
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (modelTypes.includes(file.mimetype) || modelExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new ValidationError('Only 3D model files are allowed'));
    }
  },
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB for 3D models
    files: 1
  }
});
