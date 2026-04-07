"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = __importDefault(require("./database"));
const User_1 = __importDefault(require("./models/User"));
dotenv_1.default.config();
const main = async () => {
    await (0, database_1.default)();
    const emailEnv = process.env.SUPER_ADMIN_EMAIL;
    const passwordEnv = process.env.SUPER_ADMIN_PASSWORD;
    const nameEnv = process.env.SUPER_ADMIN_NAME ?? 'Admin';
    if (!emailEnv || !passwordEnv) {
        throw new Error('Missing env vars. Please set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in server/.env');
    }
    const email = String(emailEnv).toLowerCase();
    const existing = await User_1.default.findOne({ email });
    // If you want to re-seed even when the admin exists, set FORCE_SEED=true
    const forceSeed = String(process.env.FORCE_SEED ?? '').toLowerCase() === 'true';
    if (existing && !forceSeed) {
        console.log(`[seedAdmin] Admin already exists for ${email}. Skipping (set FORCE_SEED=true to update).`);
        return;
    }
    const passwordHash = await bcryptjs_1.default.hash(passwordEnv, 10);
    if (existing) {
        existing.name = nameEnv;
        existing.password = passwordHash;
        existing.role = 'Admin';
        await existing.save();
        console.log(`[seedAdmin] Updated Admin: ${existing.email} (${existing.id})`);
        return;
    }
    await User_1.default.create({
        name: nameEnv,
        email,
        password: passwordHash,
        role: 'Admin',
        isActive: true,
    });
    console.log(`[seedAdmin] Created Admin: ${email}`);
};
main().catch((err) => {
    console.error('[seedAdmin] Failed:', err);
    process.exit(1);
});
