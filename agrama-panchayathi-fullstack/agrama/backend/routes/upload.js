const express = require('express');
const router = express.Router();
const { upload } = require('../middleware/cloudinary');

// POST /api/upload/image - simple mock for now
router.post('/image', upload.single('image'), (req, res) => {
  const imageUrl = req.file ? `/mock-image-${Date.now()}.jpg` : null;
  res.json({ 
    success: true, 
    imageUrl,
    publicId: req.file ? req.file.filename : null
  });
});

module.exports = router;

