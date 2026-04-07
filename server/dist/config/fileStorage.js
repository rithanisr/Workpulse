"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveProfileImageBuffer = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const PROFILE_IMAGE_DIRECTORY = path_1.default.join(process.cwd(), 'uploads', 'profile-images');
const MIME_TYPE_TO_EXTENSION = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};
const saveProfileImageBuffer = async (fileBuffer, mimetype) => {
    const extension = MIME_TYPE_TO_EXTENSION[mimetype];
    if (!extension) {
        throw new Error('Unsupported profile image type');
    }
    await promises_1.default.mkdir(PROFILE_IMAGE_DIRECTORY, { recursive: true });
    const fileName = `${Date.now()}-${crypto_1.default.randomUUID()}${extension}`;
    const absolutePath = path_1.default.join(PROFILE_IMAGE_DIRECTORY, fileName);
    await promises_1.default.writeFile(absolutePath, fileBuffer);
    return `/uploads/profile-images/${fileName}`;
};
exports.saveProfileImageBuffer = saveProfileImageBuffer;
