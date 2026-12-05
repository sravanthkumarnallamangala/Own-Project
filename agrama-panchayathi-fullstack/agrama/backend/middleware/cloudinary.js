
const multer = require('multer');

const multer = require('multer');

const uploadStorage = multer.memoryStorage();
const upload = multer({ 
  storage: uploadStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'), false);
  }
});

module.exports = { upload };


