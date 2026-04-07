import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const PROFILE_IMAGE_DIRECTORY = path.join(process.cwd(), 'uploads', 'profile-images');

const MIME_TYPE_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const saveProfileImageBuffer = async (fileBuffer: Buffer, mimetype: string): Promise<string> => {
  const extension = MIME_TYPE_TO_EXTENSION[mimetype];

  if (!extension) {
    throw new Error('Unsupported profile image type');
  }

  await fs.mkdir(PROFILE_IMAGE_DIRECTORY, { recursive: true });

  const fileName = `${Date.now()}-${crypto.randomUUID()}${extension}`;
  const absolutePath = path.join(PROFILE_IMAGE_DIRECTORY, fileName);

  await fs.writeFile(absolutePath, fileBuffer);

  return `/uploads/profile-images/${fileName}`;
};
