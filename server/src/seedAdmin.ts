import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

import connectDB from './database';
import User from './models/User';

dotenv.config();

const main = async () => {
  await connectDB();

  const emailEnv = process.env.SUPER_ADMIN_EMAIL;
  const passwordEnv = process.env.SUPER_ADMIN_PASSWORD;
  const nameEnv = process.env.SUPER_ADMIN_NAME ?? 'Admin';

  if (!emailEnv || !passwordEnv) {
    throw new Error(
      'Missing env vars. Please set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in server/.env'
    );
  }

  const email = String(emailEnv).toLowerCase();
  const existing = await User.findOne({ email });

  // If you want to re-seed even when the admin exists, set FORCE_SEED=true
  const forceSeed = String(process.env.FORCE_SEED ?? '').toLowerCase() === 'true';

  if (existing && !forceSeed) {
    console.log(
      `[seedAdmin] Admin already exists for ${email}. Skipping (set FORCE_SEED=true to update).`
    );
    return;
  }

  const passwordHash = await bcrypt.hash(passwordEnv, 10);

  if (existing) {
    existing.name = nameEnv;
    existing.password = passwordHash;
    existing.role = 'Admin';
    await existing.save();

    console.log(`[seedAdmin] Updated Admin: ${existing.email} (${existing.id})`);
    return;
  }

  await User.create({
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

