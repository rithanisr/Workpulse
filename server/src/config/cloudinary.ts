import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

const cloudinaryConfig = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
};

cloudinary.config(cloudinaryConfig);

const isPlaceholderValue = (value?: string) => {
  const normalized = String(value ?? '').trim().toLowerCase();
  return !normalized || normalized.startsWith('your_') || normalized.includes('placeholder');
};

const ensureCloudinaryConfigured = () => {
  if (
    isPlaceholderValue(cloudinaryConfig.cloud_name) ||
    isPlaceholderValue(cloudinaryConfig.api_key) ||
    isPlaceholderValue(cloudinaryConfig.api_secret)
  ) {
    throw new Error(
      'Cloudinary is not configured. Set valid CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET values in the server environment.'
    );
  }
};

const toUploadError = (error: unknown) => {
  if (error instanceof Error) {
    return error;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return new Error(String((error as { message?: unknown }).message ?? 'Cloudinary upload failed'));
  }

  return new Error('Cloudinary upload failed');
};

export const uploadBufferToCloudinary = async (
  fileBuffer: Buffer,
  folder = 'employee-management/profile-images'
): Promise<string> => {
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(toUploadError(error));
          return;
        }

        resolve(result.secure_url);
      }
    );

    uploadStream.end(fileBuffer);
  });
};
