const { Readable } = require('stream');
const cloudinary = require('../config/cloudinary');

/**
 * Upload a file buffer (from multer memoryStorage) to Cloudinary.
 */
const uploadBuffer = (buffer, folder = 'ecommerce') =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    Readable.from(buffer).pipe(uploadStream);
  });

const deleteImage = (publicId) => {
  if (!publicId) return Promise.resolve();
  return cloudinary.uploader.destroy(publicId);
};

module.exports = { uploadBuffer, deleteImage };
