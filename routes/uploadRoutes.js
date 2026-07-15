const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Create unique filename: timestamp-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif|webp|pdf|doc|docx/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype) || file.mimetype === 'application/pdf' || file.mimetype.includes('word');

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb('Error: Invalid file type! Only images and documents are allowed.');
    }
  }
});

// @route   POST /api/upload
// @desc    Upload a file
router.post('/', (req, res) => {
  try {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: typeof err === 'string' ? err : (err.message || 'Upload error') });
      }

      try {
        if (!req.file) {
          return res.status(400).json({ error: 'Please select a file to upload' });
        }
        
        const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
        res.json({ url: imageUrl });
      } catch (innerError) {
        console.error('Inner error:', innerError);
        res.status(500).json({ error: `Inner Server Error: ${innerError.message}` });
      }
    });
  } catch (outerError) {
    console.error('Outer error:', outerError);
    res.status(500).json({ error: `Outer Server Error: ${outerError.message}` });
  }
});

// Generic error handler for this router
router.use((err, req, res, next) => {
  res.status(500).json({ error: `Unhandled Router Error: ${err.message}` });
});

module.exports = router;
