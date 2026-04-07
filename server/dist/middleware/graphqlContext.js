"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createContext = void 0;
const auth_1 = require("./auth");
const createContext = async ({ req }) => {
    await (0, auth_1.authMiddleware)(req, {}, () => { });
    return { user: req.user, authError: req.authError, req };
};
exports.createContext = createContext;
