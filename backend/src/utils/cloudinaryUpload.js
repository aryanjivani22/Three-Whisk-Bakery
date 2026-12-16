import { cloudinary, isConfigured } from '../config/cloudinary.js';
import { AppError } from './AppError.js';

export function uploadImage(buffer) {
  if (!isConfigured) throw new AppError('Cloudinary is not configured', 503);
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'three-whisk/products', resource_type: 'image' }, (error, result) => {
      if (error || !result?.secure_url || !result?.public_id) return reject(new AppError('Image upload failed', 502));
      return resolve({ url: result.secure_url, publicId: result.public_id });
    });
    stream.end(buffer);
  });
}

export async function uploadImages(buffers) {
  const uploaded = [];
  try {
    for (const buffer of buffers) uploaded.push(await uploadImage(buffer));
    return uploaded;
  } catch (error) {
    if (uploaded.length) {
      try {
        await deleteImages(uploaded);
      } catch {
        throw new AppError('Image upload failed and partial-upload cleanup could not be completed', 502);
      }
    }
    throw error;
  }
}

export async function deleteImages(images) {
  const publicIds = [...new Set(images.map((image) => image.publicId).filter(Boolean))];
  if (!publicIds.length) return;
  if (!isConfigured) throw new AppError('Cloudinary is not configured', 503);

  for (const publicId of publicIds) {
    let result;
    try {
      result = await cloudinary.uploader.destroy(publicId, {
        resource_type: 'image',
        invalidate: true,
      });
    } catch {
      throw new AppError('Image deletion failed', 502);
    }
    if (!result || !['ok', 'not found'].includes(result.result)) {
      throw new AppError('Image deletion failed', 502);
    }
  }
}
