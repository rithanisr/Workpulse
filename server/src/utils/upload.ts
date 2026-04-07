import { ALLOWED_IMAGE_MIME_TYPES, MAX_PROFILE_IMAGE_SIZE_BYTES } from '../middleware/upload';

interface UploadLikeFile {
  mimetype: string;
}

export const streamToBuffer = async (stream: NodeJS.ReadableStream): Promise<Buffer> => {
  const chunks: Buffer[] = [];
  let totalSize = 0;

  for await (const chunk of stream) {
    const chunkBuffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalSize += chunkBuffer.length;

    if (totalSize > MAX_PROFILE_IMAGE_SIZE_BYTES) {
      throw new Error('Profile image must be 5MB or smaller');
    }

    chunks.push(chunkBuffer);
  }

  return Buffer.concat(chunks);
};

export const validateUploadedImage = (file: UploadLikeFile) => {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    throw new Error('Only JPEG, PNG, and WEBP images are allowed');
  }
};
