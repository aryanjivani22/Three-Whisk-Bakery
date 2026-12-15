import { cloudinary, isConfigured } from '../config/cloudinary.js';
import { AppError } from './AppError.js';

export function uploadImage(buffer) {
  if (!isConfigured) throw new AppError('Cloudinary is not configured', 503);
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'three-whisk/products', resource_type: 'image' }, (error, result) => {
      if (error) return reject(new AppError('Image upload failed', 502));
      return resolve({ url: result.secure_url, publicId: result.public_id });
    });
    stream.end(buffer);
  });
}
