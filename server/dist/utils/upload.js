"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUploadedImage = exports.streamToBuffer = void 0;
const upload_1 = require("../middleware/upload");
const streamToBuffer = async (stream) => {
    const chunks = [];
    let totalSize = 0;
    for await (const chunk of stream) {
        const chunkBuffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        totalSize += chunkBuffer.length;
        if (totalSize > upload_1.MAX_PROFILE_IMAGE_SIZE_BYTES) {
            throw new Error('Profile image must be 5MB or smaller');
        }
        chunks.push(chunkBuffer);
    }
    return Buffer.concat(chunks);
};
exports.streamToBuffer = streamToBuffer;
const validateUploadedImage = (file) => {
    if (!upload_1.ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
        throw new Error('Only JPEG, PNG, and WEBP images are allowed');
    }
};
exports.validateUploadedImage = validateUploadedImage;
