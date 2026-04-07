"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const jwt_1 = require("../utils/jwt");
const authMiddleware = async (req, _, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next(); // Allow unauthenticated requests to proceed
        }
        const token = authHeader.split(' ')[1];
        if (!token)
            return next();
        const decoded = jsonwebtoken_1.default.verify(token, (0, jwt_1.getJwtSecret)());
        const user = await User_1.default.findById(decoded.userId).select('-password');
        if (user) {
            req.user = user;
        }
        next();
    }
    catch (error) {
        req.authError = error instanceof Error ? error : new Error('Authentication failed');
        next();
    }
};
exports.authMiddleware = authMiddleware;
