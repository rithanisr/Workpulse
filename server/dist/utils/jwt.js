"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getJwtSecret = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET ?? process.env.JWT_KEY;
    if (!secret) {
        throw new Error('Missing JWT_SECRET in environment');
    }
    return secret;
};
exports.getJwtSecret = getJwtSecret;
