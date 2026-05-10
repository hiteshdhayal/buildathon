const multer = require('multer');
const cloudinary = require('../config/cloudinary');

// Use memory storage - files held in buffer then streamed to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Upload a buffer to Cloudinary
const uploadToCloudinary = (buffer, folder, options = {}) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', ...options },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
};

// Upload multiple files and return secure URLs
const uploadFiles = async (files, folder) => {
  if (!files || files.length === 0) return [];
  const uploads = files.map((file) => uploadToCloudinary(file.buffer, folder));
  const results = await Promise.all(uploads);
  return results.map((r) => r.secure_url);
};

// Upload single file
const uploadFile = async (file, folder) => {
  if (!file) return null;
  const result = await uploadToCloudinary(file.buffer, folder);
  return result.secure_url;
};

module.exports = { upload, uploadFiles, uploadFile };
