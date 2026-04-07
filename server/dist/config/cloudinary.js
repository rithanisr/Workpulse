"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadBufferToCloudinary = void 0;
const cloudinary_1 = require("cloudinary");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const cloudinaryConfig = {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
};
cloudinary_1.v2.config(cloudinaryConfig);
const isPlaceholderValue = (value) => {
    const normalized = String(value ?? '').trim().toLowerCase();
    return !normalized || normalized.startsWith('your_') || normalized.includes('placeholder');
};
const ensureCloudinaryConfigured = () => {
    if (isPlaceholderValue(cloudinaryConfig.cloud_name) ||
        isPlaceholderValue(cloudinaryConfig.api_key) ||
        isPlaceholderValue(cloudinaryConfig.api_secret)) {
        throw new Error('Cloudinary is not configured. Set valid CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET values in the server environment.');
    }
};
const toUploadError = (error) => {
    if (error instanceof Error) {
        return error;
    }
    if (error && typeof error === 'object' && 'message' in error) {
        return new Error(String(error.message ?? 'Cloudinary upload failed'));
    }
    return new Error('Cloudinary upload failed');
};
const uploadBufferToCloudinary = async (fileBuffer, folder = 'employee-management/profile-images') => {
    ensureCloudinaryConfigured();
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary_1.v2.uploader.upload_stream({
            folder,
            resource_type: 'image',
        }, (error, result) => {
            if (error || !result?.secure_url) {
                reject(toUploadError(error));
                return;
            }
            resolve(result.secure_url);
        });
        uploadStream.end(fileBuffer);
    });
};
exports.uploadBufferToCloudinary = uploadBufferToCloudinary;
