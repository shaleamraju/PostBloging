const multer = require('multer');
const cloudinary = require('../config/cloudinary.js');

const storage = {
  _handleFile(req, file, callback) {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'blog_posts', resource_type: 'image', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'] },
      (error, result) => {
        if (error) return callback(error);
        return callback(null, {
          path: result.secure_url,
          filename: result.public_id,
          public_id: result.public_id,
          size: result.bytes,
        });
      },
    );
    file.stream.pipe(stream);
  },

  _removeFile(req, file, callback) {
    if (!file.public_id) return callback(null);
    cloudinary.uploader.destroy(file.public_id).then(() => callback(null), callback);
  },
};

module.exports = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      const error = new Error('Please upload a JPG, PNG, or WebP image');
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});
