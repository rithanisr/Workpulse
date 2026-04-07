"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileImageUpload = exports.ALLOWED_IMAGE_MIME_TYPES = exports.MAX_PROFILE_IMAGE_SIZE_BYTES = void 0;
const multer_1 = __importDefault(require("multer"));
exports.MAX_PROFILE_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
exports.ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
exports.profileImageUpload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: exports.MAX_PROFILE_IMAGE_SIZE_BYTES,
        files: 1,
    },
    fileFilter: (_req, file, cb) => {
        if (!exports.ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
            cb(new Error('Only JPEG, PNG, and WEBP images are allowed'));
            return;
        }
        cb(null, true);
    },
});
