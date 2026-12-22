import multer from 'multer';

// Uses memoryStorage so uploads work on read-only serverless hosts (Vercel)
// and SHA-256 hashing + Gemini analysis operate directly on the Buffer.
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB limit (safe for serverless & MongoDB data URI storage)
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
      return;
    }
    cb(null, true);
  },
});
